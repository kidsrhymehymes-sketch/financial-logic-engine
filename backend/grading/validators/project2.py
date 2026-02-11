def validate_project_2(all_data):
    """
    Validates Project 2: The 3-Statement Model.
    Input: A dictionary { 'income': [...], 'balance': [...], 'cash': [...] }
    """
    score = 100
    feedback = []
    passed = False
    
    try:
        # 1. Get the sheets
        income_sheet = all_data.get('income', [])
        balance_sheet = all_data.get('balance', [])
        
        # 2. Check Linkage: Equity (Row 3 in 0-index) should equal Net Income
        # We check the calculated values in Column B (Year 1)
        # Income Statement Net Income is usually Row 3, Col 1
        net_income = float(income_sheet[3][1]) 
        
        # Balance Sheet Equity is usually Row 3, Col 1
        equity = float(balance_sheet[3][1])
        
        if abs(net_income - equity) < 0.1:
            feedback.append("✅ Net Income flows to Equity correctly.")
        else:
            score -= 50
            feedback.append(f"FAIL: Broken Linkage. Net Income is {net_income}, but Equity is {equity}.")

        # 3. Check Balance: Assets = Liab + Equity
        # Assets: Row 1, Col 1
        assets = float(balance_sheet[1][1])
        # Liab: Row 2, Col 1
        liab = float(balance_sheet[2][1])
        
        if abs(assets - (liab + equity)) < 0.1:
             feedback.append("✅ Balance Sheet balances (Assets = L+E).")
        else:
             score -= 50
             feedback.append("CRITICAL FAIL: Balance Sheet does not balance.")

        if score == 100:
            passed = True
            
    except Exception as e:
        return {"passed": False, "score": 0, "feedback": ["System Error: " + str(e)], "vp_message": "Model structure invalid."}

    return {
        "passed": passed,
        "score": score,
        "feedback": feedback,
        "vp_message": "Excellent work. The model is linked and balanced." if passed else "The model is broken. Fix the links."
    }