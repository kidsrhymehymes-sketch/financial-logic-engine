# backend/grading/validators/project3.py
import numpy as np

def validate_project_3(grid_data):
    """
    Validates Project 3: SaaS Valuation (DCF).
    """
    score = 100
    feedback = []
    passed = False
    
    try:
        # 1. Get the Data
        assumptions = grid_data.get('assumptions', [])
        dcf_model = grid_data.get('dcf', [])

        # 2. Extract Key Inputs (Safe Parsing)
        def get_val(sheet, row, col):
            try:
                val = str(sheet[row][col]).replace('$', '').replace(',', '')
                return float(val)
            except:
                return 0.0

        # Assumptions
        shares = get_val(assumptions, 2, 1) # Row 2, Col 1
        debt = get_val(assumptions, 3, 1)   # Row 3, Col 1
        
        # User's Calculated Share Price (DCF Sheet, Row 7, Col 1)
        user_price = get_val(dcf_model, 7, 1)

        # 3. Calculate CORRECT Answer (The "Answer Key")
        # Cash Flows: 200, 250, 300, 350, 400
        # WACC: 10% (0.10)
        # Terminal Growth: 3% (0.03)
        
        # PV of Cash Flows
        cash_flows = [200, 250, 300, 350, 400]
        wacc = 0.10
        g = 0.03
        
        pv_cf = 0
        for i, cf in enumerate(cash_flows):
            year = i + 1
            pv_cf += cf / ((1 + wacc) ** year)
            
        # Terminal Value = (Final CF * (1+g)) / (WACC - g)
        final_cf = cash_flows[-1]
        tv = (final_cf * (1 + g)) / (wacc - g)
        pv_tv = tv / ((1 + wacc) ** 5) # Discount TV back 5 years
        
        enterprise_value = pv_cf + pv_tv
        equity_value = enterprise_value - debt
        correct_price = equity_value / shares

        # 4. Grade the User
        # We allow a small margin of error ($1.00)
        if abs(user_price - correct_price) < 1.0:
            passed = True
            feedback.append(f"✅ Spot on! The fair value is indeed ${correct_price:.2f}.")
            if correct_price > 25.00:
                vp_msg = f"Approved. The model says ${correct_price:.2f}, which is higher than $25. BUY THE COMPANY."
            else:
                vp_msg = f"Approved. The model says ${correct_price:.2f}. It's overvalued. PASS."
        else:
            score = 0
            feedback.append(f"FAIL: Your Share Price is ${user_price:.2f}. The math says it should be approx ${correct_price:.2f}.")
            vp_msg = "Your valuation is way off. Check your discount factors."

    except Exception as e:
        return {"passed": False, "score": 0, "feedback": ["System Error: " + str(e)], "vp_message": "Model crashed."}

    return {
        "passed": passed,
        "score": score,
        "feedback": feedback,
        "vp_message": vp_msg
    }