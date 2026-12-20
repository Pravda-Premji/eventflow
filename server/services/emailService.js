const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

const sendVerificationEmail = async (email, verificationUrl) => {
    try {
        const { data, error } = await resend.emails.send({
            from: "EventFlow <onboarding@resend.dev>",
            to: [email],
            subject: "Verify Your EventFlow Account",
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px;">
                    <h2>Welcome to EventFlow!</h2>

                    <p>Thank you for creating an account.</p>

                    <p>Please click the button below to verify your email address.</p>

                    <a href="${verificationUrl}"
                       style="display: inline-block;
                       padding: 12px 20px;
                       background-color: #2563eb;
                       color: white;
                       text-decoration: none;
                       border-radius: 5px;">
                        Verify Email
                    </a>

                    <p>This verification link will expire in 24 hours.</p>

                    <p>If you did not create this account, please ignore this email.</p>
                </div>
            `
        });

        if (error) {
            console.error("Resend email error:", error);
            throw new Error("Failed to send verification email.");
        }

        console.log("Verification email sent:", data.id);

        return data;

    } catch (error) {
        console.error("Email service error:", error.message);
        throw error;
    }
};

module.exports = { sendVerificationEmail };
