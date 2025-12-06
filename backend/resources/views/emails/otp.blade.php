<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Password Reset Code</title>
    <style>
        body,
        table,
        td,
        a {
            -webkit-text-size-adjust: 100%;
            -ms-text-size-adjust: 100%;
        }

        table,
        td {
            mso-table-lspace: 0pt;
            mso-table-rspace: 0pt;
        }

        img {
            -ms-interpolation-mode: bicubic;
        }

        a[x-apple-data-detectors] {
            color: inherit !important;
            text-decoration: none !important;
            font-size: inherit !important;
            font-family: inherit !important;
            font-weight: inherit !important;
            line-height: inherit !important;
        }

        @media only screen and (max-width: 600px) {
            .mobile-padding {
                padding: 20px !important;
            }

            .content-width {
                width: 100% !important;
                max-width: 100% !important;
            }

            .otp-code {
                font-size: 32px !important;
                padding: 15px 25px !important;
            }
        }
    </style>
</head>

<body style="margin: 0; padding: 0; background-color: #f4f4f4; font-family: Arial, sans-serif; line-height: 1.6;">

    <table border="0" cellpadding="0" cellspacing="0" width="100%" style="table-layout: fixed;">
        <tr>
            <td align="center" style="padding: 20px 10px;">
                <table border="0" cellpadding="0" cellspacing="0" width="600" class="content-width" style="background-color: #ffffff; border-radius: 8px; box-shadow: 0 4px 8px rgba(0,0,0,0.05);">

                    <tr>
                        <td align="center" class="mobile-padding" style="padding: 30px 40px 10px 40px;">
                            <h1 style="color: #10b981; font-size: 24px; margin: 0;">Password Reset</h1>
                        </td>
                    </tr>

                    <tr>
                        <td align="left" class="mobile-padding" style="padding: 20px 40px 10px 40px; color: #555555;">
                            <p style="margin-bottom: 20px;">
                                You requested a password reset for your account. Please use the verification code below to complete the process.
                            </p>

                            <table border="0" cellpadding="0" cellspacing="0" align="center" style="margin-bottom: 25px;">
                                <tr>
                                    <td align="center" style="padding: 15px 30px; background-color: #f0fdf4; border: 2px solid #a7f3d0; border-radius: 6px; color: #065f46; font-size: 28px; font-weight: bold; letter-spacing: 5px;" class="otp-code">
                                        {{ $otp }}
                                    </td>
                                </tr>
                            </table>

                            <p style="margin-top: 0;">
                                This code is valid for <b><em>5 minutes</em></b>. If you did not request a password reset, you can safely ignore this email.
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <td align="center" class="mobile-padding" style="padding: 10px 40px 30px 40px; font-size: 12px; color: #aaaaaa;">
                            <hr style="border: 0; border-top: 1px solid #eeeeee; margin: 20px 0;">
                            Copyright &copy; {{ date('Y') }} {{ config('app.owner') }}. All rights reserved.
                        </td>
                    </tr>

                </table>
            </td>
        </tr>
    </table>

</body>

</html>