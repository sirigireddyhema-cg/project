# TICKET_QUESTIONS = {
#     "Hardware Issues": [
#         "Is the device powered on?",
#         "Have you tried restarting the device?",
#         "Are all cables properly connected?",
#         "Is there any visible damage to the hardware?",
#         "When did the issue first occur?"
#     ],
#     "Software Installation & Updates": [
#         "What software are you trying to install/update?",
#         "Have you checked if your system meets the minimum requirements?",
#         "Are you getting any error messages? If yes, what do they say?",
#         "Have you tried running the installer as administrator?",
#         "Is your antivirus software blocking the installation?"
#     ],
#     "Network Connectivity": [
#         "Are other devices able to connect to the network?",
#         "Have you tried restarting your router/modem?",
#         "Can you see the network in your available networks list?",
#         "Are you using WiFi or Ethernet connection?",
#         "Have you recently changed your network password?"
#     ],
#     "Access & Permissions": [
#         "What system or application are you trying to access?",
#         "What is your username/email for this system?",
#         "What error message are you receiving?",
#         "When did you last have access to this system?",
#         "Have you recently changed your password?"
#     ]
# }

# SYSTEM_RESPONSES = {
#     "Hardware Issues": {
#         "keywords": {
#             "powered on": "Please ensure the power cable is securely connected and the power outlet is working. Try plugging another device into the same outlet to verify.",
#             "restart": "Great! Restarting often resolves many hardware issues. Please wait 30 seconds before turning it back on.",
#             "cables": "Please check all cable connections are secure. Try unplugging and replugging each cable.",
#             "damage": "If there's visible damage, please do not attempt to use the device. We'll escalate this to a technician.",
#             "default": "Based on your responses, please try the following: 1) Power cycle the device, 2) Check all connections, 3) Look for any error lights or beeps."
#         }
#     },
#     "Software Installation & Updates": {
#         "keywords": {
#             "requirements": "Please verify your system specifications match the software requirements. You can find system requirements on the software's official website.",
#             "error": "Please take a screenshot of the error message and note the exact error code if available.",
#             "administrator": "Right-click the installer and select 'Run as Administrator'. This often resolves permission issues.",
#             "antivirus": "Temporarily disable your antivirus software during installation, then re-enable it afterwards.",
#             "default": "Try these steps: 1) Run as administrator, 2) Temporarily disable antivirus, 3) Clear temp files, 4) Restart and try again."
#         }
#     },
#     "Network Connectivity": {
#         "keywords": {
#             "other devices": "If other devices can connect, the issue is likely with your specific device. Try forgetting the network and reconnecting.",
#             "router": "Excellent troubleshooting step! Wait 30 seconds before plugging the router back in.",
#             "network list": "If you can't see the network, try: 1) Check if WiFi is enabled, 2) Move closer to the router, 3) Restart your device.",
#             "wifi": "For WiFi issues, try moving closer to the router. For Ethernet, check the cable and port.",
#             "password": "If the password changed, you'll need to forget the network and reconnect with the new password.",
#             "default": "Please try: 1) Restart your device, 2) Restart the router, 3) Forget and reconnect to the network, 4) Check for any network outages in your area."
#         }
#     },
#     "Access & Permissions": {
#         "keywords": {
#             "username": "Please verify you're using the correct username/email. Check for any typos or extra spaces.",
#             "error": "Common access errors: 'Access Denied' usually means permissions issue, 'Account Locked' means too many failed attempts.",
#             "password": "If you recently changed your password, make sure you're using the new one. Try resetting your password if needed.",
#             "last access": "If you had access before, your permissions may have been changed. We'll need to escalate this to an administrator.",
#             "default": "Please try: 1) Verify your credentials, 2) Clear browser cache/cookies, 3) Try a different browser, 4) Reset your password if needed."
#         }
#     }
# }

# def get_questions_for_type(ticket_type: str):
#     """Get automated questions for a specific ticket type"""
#     return TICKET_QUESTIONS.get(ticket_type, [])

# def generate_system_response(ticket_type: str, answers: list):
#     """Generate automated response based on user answers"""
#     responses_config = SYSTEM_RESPONSES.get(ticket_type, {})
#     keywords = responses_config.get("keywords", {})
    
#     # Analyze answers for keywords
#     all_answers = " ".join(answers).lower()
    
#     matched_responses = []
#     for keyword, response in keywords.items():
#         if keyword != "default" and keyword in all_answers:
#             matched_responses.append(response)
    
#     if matched_responses:
#         return "\n\n".join(matched_responses)
#     else:
#         return keywords.get("default", "Thank you for providing this information. Let me connect you with a specialist who can help further.")

# def should_escalate_to_agent(feedback: str):
#     """Determine if ticket should be escalated based on feedback"""
#     negative_keywords = ["not", "didn't", "doesn't", "still", "problem", "issue", "help", "unresolved"]
#     feedback_lower = feedback.lower()
    
#     # If feedback contains negative keywords, escalate
#     for keyword in negative_keywords:
#         if keyword in feedback_lower:
#             return True
    
#     return False
