# ============================================================
# process.py - Smart Data Cleaning Pipeline
# ============================================================
import pandas as pd
import numpy as np
import json
import sys
import os
import io

# Force UTF-8 encoding for stdout
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

def clean_data(input_csv, output_json, output_csv):
    try:
        # 1. Read CSV Safely
        df = pd.read_csv(input_csv)
    except Exception as e:
        print(f"Error reading CSV: {str(e)}")
        sys.exit(1)

    original_rows = len(df)
    original_cols = len(df.columns)
    cleaning_steps = []
    
    # Missing values tracking BEFORE
    missing_before = df.isna().sum().to_dict()

    # ---------------------------------------------------------
    # 7. Rename column names (lowercase, spaces to underscores)
    # ---------------------------------------------------------
    old_cols = list(df.columns)
    df.columns = [str(c).strip().lower().replace(" ", "_").replace(".", "") for c in df.columns]
    
    # ---------------------------------------------------------
    # 2. Drop completely empty rows and duplicate rows
    # ---------------------------------------------------------
    df.dropna(how="all", inplace=True)
    rows_after_empty = len(df)
    empty_removed = original_rows - rows_after_empty
    if empty_removed > 0:
        cleaning_steps.append(f"Removed {empty_removed} completely empty rows.")

    df.drop_duplicates(inplace=True)
    duplicate_rows_removed = rows_after_empty - len(df)
    if duplicate_rows_removed > 0:
        cleaning_steps.append(f"Removed {duplicate_rows_removed} duplicate rows.")

    # ---------------------------------------------------------
    # 8. Drop columns with > 70% missing values
    # ---------------------------------------------------------
    threshold = int(0.7 * len(df))
    dropped_cols = []
    for col in df.columns:
        if df[col].isna().sum() > threshold:
            df.drop(columns=[col], inplace=True)
            dropped_cols.append(col)
    if dropped_cols:
        cleaning_steps.append(f"Dropped columns due to > 70% missing values: {', '.join(dropped_cols)}")

    # ---------------------------------------------------------
    # 4 & 5. Standardize text, Type Conversion (Optimised)
    # ---------------------------------------------------------
    for col in df.columns:
        if df[col].dtype == 'object':
            # Vectorised string cleaning (much faster than .apply)
            df[col] = df[col].astype(str).str.strip().str.lower()
            df[col] = df[col].replace(['nan', 'none', 'null', ''], np.nan)
            
            # Efficiently check for numeric conversion
            numeric_test = pd.to_numeric(df[col], errors='coerce')
            if numeric_test.notna().sum() > len(df) * 0.5:
                df[col] = numeric_test
                cleaning_steps.append(f"Converted '{col}' to numeric.")
                continue

            # Efficiently check for datetime conversion
            try:
                # Use a sample to guess if it's worth full conversion
                sample_valid = pd.to_datetime(df[col].dropna().head(100), errors='coerce').notna().sum()
                if sample_valid > 5:
                    test_col = pd.to_datetime(df[col], errors='coerce')
                    if test_col.notna().sum() > len(df) * 0.4:
                        df[col] = test_col
                        cleaning_steps.append(f"Converted '{col}' to datetime.")
            except:
                pass

    # ---------------------------------------------------------
    # 3. Handle missing values
    # ---------------------------------------------------------
    missing_filled_total = 0
    numeric_cols = df.select_dtypes(include=[np.number]).columns
    for col in df.columns:
        miss_count = int(df[col].isna().sum())
        if miss_count > 0:
            missing_filled_total += miss_count
            if col in numeric_cols:
                fill_val = df[col].mean()
                if pd.isna(fill_val): fill_val = 0
                df[col] = df[col].fillna(fill_val)
                cleaning_steps.append(f"Filled missing numeric values in '{col}' with mean.")
            else:
                mode_res = df[col].mode()
                fill_val = mode_res[0] if not mode_res.empty else "unknown"
                df[col] = df[col].fillna(fill_val)
                cleaning_steps.append(f"Filled missing categorical values in '{col}' with mode.")

    # ---------------------------------------------------------
    # 6. IQR Outlier Detection
    # ---------------------------------------------------------
    outliers_info = {}
    for col in numeric_cols:
        Q1 = df[col].quantile(0.25)
        Q3 = df[col].quantile(0.75)
        IQR = Q3 - Q1
        lower_bound = Q1 - 1.5 * IQR
        upper_bound = Q3 + 1.5 * IQR
        
        outliers = df[(df[col] < lower_bound) | (df[col] > upper_bound)]
        outlier_count = int(len(outliers))
        if outlier_count > 0:
            outliers_info[col] = outlier_count
            cleaning_steps.append(f"Flagged {outlier_count} outliers in '{col}'.")

    # ---------------------------------------------------------
    # Prepare JSON Output
    # ---------------------------------------------------------
    cleaned_rows = len(df)
    
    missing_after = df.isna().sum().to_dict()
    
    column_types = {str(col): str(dtype) for col, dtype in df.dtypes.items()}
    
    # Correlation Matrix (only numeric)
    correlation = {}
    if len(numeric_cols) > 1:
        corr_df = df[numeric_cols].corr()
        # Round it and convert to dict
        for c in corr_df.columns:
            correlation[c] = {k: round(v, 2) if not pd.isna(v) else 0 for k, v in corr_df[c].items()}

    # Summary Statistics
    statistics = {}
    if len(numeric_cols) > 0:
        desc = df[numeric_cols].describe()
        for idx in desc.index:
            statistics[str(idx)] = {str(c): float(desc.loc[idx, c]) for c in desc.columns}

    # Top 5 Categorical
    categorical_top_values = {}
    cat_cols = df.select_dtypes(exclude=[np.number, 'datetime']).columns
    for col in cat_cols:
        top_cats = df[col].value_counts().head(5).to_dict()
        categorical_top_values[col] = {str(k): int(v) for k, v in top_cats.items()}

    # Sample Data Formatting (convert dates to strings, etc.)
    sample_df = df.head(10).copy()
    for col in sample_df.select_dtypes(include=['datetime']).columns:
        sample_df[col] = sample_df[col].astype(str)
    sample_data = sample_df.to_dict(orient="records")

    json_result = {
        "summary": {
            "original_rows": int(original_rows),
            "original_columns": int(original_cols),
            "cleaned_rows": int(cleaned_rows),
            "cleaned_columns": int(len(df.columns)),
            "removed_rows": int(original_rows - cleaned_rows),
            "duplicate_rows_removed": int(duplicate_rows_removed),
            "missing_values_filled": int(missing_filled_total),
            "dropped_columns": dropped_cols
        },
        "cleaning_steps": cleaning_steps,
        "column_types": column_types,
        "missing_values": {
            "before": {str(k): int(v) for k, v in missing_before.items()},
            "after": {str(k): int(v) for k, v in missing_after.items()}
        },
        "outliers": outliers_info,
        "correlation": correlation,
        "statistics": statistics,
        "categorical_top_values": categorical_top_values,
        "sample_data": [{str(k): (str(v) if pd.isna(v) else v) for k, v in row.items()} for row in sample_data]
    }

    # Save outputs
    # Make dirs if not exist
    os.makedirs(os.path.dirname(output_csv), exist_ok=True)
    os.makedirs(os.path.dirname(output_json), exist_ok=True)
    
    # Save clean CSV
    df.to_csv(output_csv, index=False)
    
    # Save JSON
    with open(output_json, "w", encoding="utf-8") as f:
        json.dump(json_result, f, indent=2)

    print("Pipeline execution complete.")


if __name__ == "__main__":
    if len(sys.argv) != 4:
        print("Usage: python process.py <input_csv> <output_json> <output_csv>")
        sys.exit(1)

    input_csv = sys.argv[1]
    output_json = sys.argv[2]
    output_csv = sys.argv[3]
    
    if not os.path.exists(input_csv):
        print(f"Error: input file {input_csv} does not exist.")
        sys.exit(1)

    clean_data(input_csv, output_json, output_csv)
