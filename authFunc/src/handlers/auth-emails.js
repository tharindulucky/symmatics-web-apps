const brandName = "Symmatics";

const subjects = {
    CustomMessage_SignUp: `Verify your ${brandName} account`,
    CustomMessage_ResendCode: `Your new ${brandName} verification code`,
    CustomMessage_ForgotPassword: `Reset your ${brandName} password`,
    CustomMessage_UpdateUserAttribute: `Verify your updated ${brandName} account detail`,
    CustomMessage_VerifyUserAttribute: `Verify your ${brandName} account detail`,
    CustomMessage_AdminCreateUser: `Your ${brandName} account is ready`,
    default: `${brandName} verification code`
};

const escapeHtml = (value = "") =>
    String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

const buildCodeEmail = ({ title, intro, code, actionText }) => `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f4f6f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f4f6f9; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; max-width: 600px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05); overflow: hidden;">
          <tr>
            <td height="4" style="background-color: #0066cc;"></td>
          </tr>
          <tr>
            <td style="padding: 40px 30px;">
              <h2 style="margin: 0 0 20px 0; color: #1a1a1a; font-size: 24px; font-weight: 700; text-align: center;">${title}</h2>
              <p style="margin: 0 0 25px 0; color: #4a4a4a; font-size: 16px; line-height: 1.6; text-align: center;">
                ${intro}
              </p>
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 30px;">
                <tr>
                  <td align="center">
                    <div style="background-color: #f0f7ff; border: 1px solid #d0e7ff; color: #0066cc; font-size: 32px; font-weight: 700; letter-spacing: 6px; padding: 16px 32px; border-radius: 6px; display: inline-block;">
                      ${code}
                    </div>
                  </td>
                </tr>
              </table>
              <p style="margin: 0; color: #7a7a7a; font-size: 14px; line-height: 1.5; text-align: center;">
                ${actionText}
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color: #fafbfc; padding: 20px 30px; border-top: 1px solid #edf2f7; text-align: center; color: #a0aec0; font-size: 12px;">
              &copy; 2026 Symmatics. All rights reserved.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

const buildAdminCreateUserEmail = ({ username, temporaryPassword }) => `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your ${brandName} Account</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f4f6f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f4f6f9; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; max-width: 600px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05); overflow: hidden;">
          <tr>
            <td height="4" style="background-color: #0066cc;"></td>
          </tr>
          <tr>
            <td style="padding: 40px 30px;">
              <h2 style="margin: 0 0 20px 0; color: #1a1a1a; font-size: 24px; font-weight: 700; text-align: center;">Your account is ready</h2>
              <p style="margin: 0 0 25px 0; color: #4a4a4a; font-size: 16px; line-height: 1.6; text-align: center;">
                Use the username and temporary password below to sign in. You will be asked to set a new password after your first login.
              </p>
              <p style="margin: 0 0 16px 0; color: #4a4a4a; font-size: 16px; line-height: 1.6; text-align: center;">
                <strong>Username:</strong> ${username}
              </p>
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 30px;">
                <tr>
                  <td align="center">
                    <div style="background-color: #f0f7ff; border: 1px solid #d0e7ff; color: #0066cc; font-size: 24px; font-weight: 700; letter-spacing: 2px; padding: 16px 32px; border-radius: 6px; display: inline-block;">
                      ${temporaryPassword}
                    </div>
                  </td>
                </tr>
              </table>
              <p style="margin: 0; color: #7a7a7a; font-size: 14px; line-height: 1.5; text-align: center;">
                This temporary password will expire shortly. If you were not expecting this account, you can safely disregard this email.
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color: #fafbfc; padding: 20px 30px; border-top: 1px solid #edf2f7; text-align: center; color: #a0aec0; font-size: 12px;">
              &copy; 2026 Symmatics. All rights reserved.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

const getMessage = (triggerSource, event) => {
    const code = event.request?.codeParameter || "{####}";
    const username = event.request?.usernameParameter || escapeHtml(event.userName);

    switch (triggerSource) {
        case "CustomMessage_SignUp":
            return buildCodeEmail({
                title: "Welcome to Symmatics",
                intro: "Thank you for signing up! To securely activate your account, use the verification token provided below:",
                code,
                actionText: "This confirmation security code will expire shortly. If you did not create this registration profile, you can safely disregard this email."
            });
        case "CustomMessage_ResendCode":
            return buildCodeEmail({
                title: "Here is your new verification code",
                intro: "Use this new code to complete your Symmatics account verification.",
                code,
                actionText: "This confirmation security code will expire shortly. If you did not request a new code, you can safely disregard this email."
            });
        case "CustomMessage_ForgotPassword":
            return buildCodeEmail({
                title: "Reset your password",
                intro: "We received a request to reset your Symmatics password. Use this code to continue.",
                code,
                actionText: "This password reset security code will expire shortly. If you did not request this reset, you can safely disregard this email."
            });
        case "CustomMessage_UpdateUserAttribute":
        case "CustomMessage_VerifyUserAttribute":
            return buildCodeEmail({
                title: "Verify your account detail",
                intro: "Use this code to verify the updated detail on your Symmatics account.",
                code,
                actionText: "This confirmation security code will expire shortly. If you did not request this change, you can safely disregard this email."
            });
        case "CustomMessage_AdminCreateUser":
            return buildAdminCreateUserEmail({
                username,
                temporaryPassword: code
            });
        default:
            return buildCodeEmail({
                title: "Your verification code",
                intro: "Use this code to continue with your Symmatics account action.",
                code,
                actionText: "This confirmation security code will expire shortly. If you did not request this action, you can safely disregard this email."
            });
    }
};

export const handleCustomMessage = async (event) => {
    const triggerSource = event.triggerSource;

    if (!triggerSource?.startsWith("CustomMessage_")) {
        console.warn("Received non-CustomMessage Cognito event:", triggerSource);
        return event;
    }

    event.response.emailSubject = subjects[triggerSource] || subjects.default;
    event.response.emailMessage = getMessage(triggerSource, event);

    return event;
};
