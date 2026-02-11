import pandas as pd

def validate_project_1(grid_data):
    """
    Strictly grades Project 1: Data Cleaning.
    """
    score = 100
    feedback = []
    passed = False
    
    try:
        # Basic check to ensure data exists
        if not grid_data:
            return {"passed": False, "score": 0, "feedback": ["Empty data received."], "vp_message": "Where is the data?"}

        # Convert the raw grid data into a Pandas DataFrame
        headers = grid_data[0]
        rows = grid_data[1:]
        df = pd.DataFrame(rows, columns=headers)
        
        # --- CHECK 1: The "Currency String" Trap ---
        if 'Revenue' in df.columns:
            # Check if there are still '$' or ',' in the column
            if df['Revenue'].astype(str).str.contains(r'[\$,]', regex=True).any():
                score -= 30
                feedback.append("FAIL: 'Revenue' column has text symbols ($ or ,). Clean it.")
            else:
                feedback.append("✅ Revenue is clean.")

        # --- CHECK 2: The "Date Format" Trap ---
        if 'Date' in df.columns:
            try:
                pd.to_datetime(df['Date'], format='%Y-%m-%d', errors='raise')
                feedback.append("✅ Dates are valid.")
            except:
                score -= 30
                feedback.append("FAIL: Dates must be YYYY-MM-DD format.")

        # --- CHECK 3: Whitespace Trap ---
        if 'Store' in df.columns:
            if (df['Store'].str.len() != df['Store'].str.strip().str.len()).any():
                score -= 20
                feedback.append("FAIL: 'Store' column has hidden spaces. Use TRIM.")
            else:
                feedback.append("✅ Store names are clean.")

        # Score Calculation
        if score >= 80:
            passed = True

    except Exception as e:
        # This indented block handles crashes
        return {"passed": False, "score": 0, "feedback": [f"System Error: {str(e)}"], "vp_message": "System Error"}

    # Define the final message specifically
    final_msg = "Good job. The data is ready for the warehouse." if passed else "Too messy. Fix the errors above."

    return {
        "passed": passed,
        "score": score,
        "feedback": feedback,
        "vp_message": final_msg
    }