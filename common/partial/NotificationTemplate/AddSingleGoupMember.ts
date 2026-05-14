export const smsTemplateSingleGroupMember = `
<!DOCTYPE html>
<html>
  <head>
    <title>RMN Invite</title>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link
      href="https://fonts.googleapis.com/css2?family=Poppins:wght@500&display=swap"
      rel="stylesheet"
    />
    <link rel="preconnect" href="https://fonts.gstatic.com" />
    <style type="text/css">
      /* Base styles */
      body {
        margin: 0;
        padding: 0;
        /* font-family: Arial, sans-serif; */
        font-family: "Poppins", sans-serif;
        font-size: 14px;
        line-height: 1.5;
        color: #333;
        background-color: #f5f5f5;
      }

      .container {
        max-width: 375px;
        margin: 0 auto;
        padding: 0px;
        box-sizing: border-box;
        background-color: white;
        border-radius: 8px;
        border-radius: 60px 60px 0px 0px;
        border-top: 10px solid #F8F9FA;
        border-right: 10px solid #F8F9FA;
        border-left: 10px solid #F8F9FA;
        background: #FFF;
        box-shadow: 0px 8.021px 40.107px 0px rgba(63, 63, 63, 0.10);
      }
    </style>
  </head>
  <body>
    <div class="container">
      <!-- Main content -->
      <div style="padding: 40px 20px 10px;">
        <p style="
            font-size: 14px;
            font-weight: 500;
            color: #8A898E;
            line-height: normal;
            margin: 0px 0px 3px 17px;
          ">
          {{brand.name}}
        </p>
        <p
          style="
            font-size: 16px;
            font-weight: 500;
            color: #000;
            line-height: normal;
            background-color: #E9ECEF;
            padding: 15px 18px;
            border-radius: 20px;
            position: relative;
          "
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="27" height="26" viewBox="0 0 27 26" fill="none" style="position: absolute; bottom: 0px; left: -8px;">
            <path fill-rule="evenodd" clip-rule="evenodd" d="M9.01799 11.6242C8.81416 10.5681 8.70742 9.47731 8.70742 8.36163V0.704102H25.8243V25.4785C21.6789 25.4785 17.8778 24.0049 14.916 21.553C11.9613 23.5213 7.22375 25.3921 1.5 24.3514C3.07655 23.6758 9.15753 19.6218 8.93231 11.5138C8.9597 11.5515 8.98828 11.5883 9.01799 11.6242Z" fill="#E9ECEF"/>
            <path d="M9.01799 11.6242L8.74748 11.8478L9.36257 11.5577L9.01799 11.6242ZM8.70742 0.704102V0.353166H8.35649V0.704102H8.70742ZM25.8243 0.704102H26.1752V0.353166H25.8243V0.704102ZM25.8243 25.4785V25.8294H26.1752V25.4785H25.8243ZM14.916 21.553L15.1398 21.2827L14.9387 21.1162L14.7215 21.261L14.916 21.553ZM1.5 24.3514L1.36176 24.0289L0.290122 24.4882L1.43722 24.6967L1.5 24.3514ZM8.93231 11.5138L9.21613 11.3074L8.55007 10.3916L8.58151 11.5236L8.93231 11.5138ZM8.35649 8.36163C8.35649 9.49974 8.46538 10.6128 8.67341 11.6907L9.36257 11.5577C9.16295 10.5234 9.05836 9.45488 9.05836 8.36163H8.35649ZM8.35649 0.704102V8.36163H9.05836V0.704102H8.35649ZM25.8243 0.353166H8.70742V1.05504H25.8243V0.353166ZM26.1752 25.4785V0.704102H25.4733V25.4785H26.1752ZM14.6922 21.8233C17.7146 24.3254 21.5943 25.8294 25.8243 25.8294V25.1275C21.7636 25.1275 18.041 23.6844 15.1398 21.2827L14.6922 21.8233ZM1.43722 24.6967C7.27275 25.7577 12.1015 23.8496 15.1106 21.8451L14.7215 21.261C11.8212 23.193 7.17476 25.0265 1.56278 24.0062L1.43722 24.6967ZM8.58151 11.5236C8.69143 15.4807 7.26445 18.4422 5.61779 20.5005C3.96423 22.5675 2.09628 23.7141 1.36176 24.0289L1.63824 24.674C2.48028 24.3131 4.44109 23.0949 6.16586 20.939C7.89751 18.7744 9.39842 15.6549 9.28311 11.5041L8.58151 11.5236ZM9.2885 11.4007C9.26331 11.3702 9.23919 11.3391 9.21613 11.3074L8.6485 11.7202C8.68022 11.7638 8.71324 11.8064 8.74748 11.8478L9.2885 11.4007Z" fill="#E9ECEF"/>
          </svg>
         Congratulations! You’re invited as Member of {{brand.groupName}} Group in {{brand.groupCommunityName}} community. You can now create and share engaging content with others: [Group link]
        </p>
      </div>
      <img src={{smsInput}} class="w-100"/>
    </div>
  </body>
</html>`;

export const appPushTemplateSingleGroupMember = `
<!DOCTYPE html>
<html>
  <head>
    <title>RMN Invite</title>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link
      href="https://fonts.googleapis.com/css2?family=Poppins:wght@500&display=swap"
      rel="stylesheet"
    />
    <link rel="preconnect" href="https://fonts.gstatic.com" />
    <style type="text/css">
      /* Base styles */
      body {
        margin: 0;
        padding: 0;
        /* font-family: Arial, sans-serif; */
        font-family: "Poppins", sans-serif;
        font-size: 14px;
        line-height: 1.5;
        color: #333;
        background-color: #f5f5f5;
      }

      .container {
        max-width: 375px;
        margin: 0 auto;
        padding: 0px;
        box-sizing: border-box;
        background-color: white;
        border-radius: 8px;
        border-radius: 60px 60px 0px 0px;
        border-top: 10px solid #F8F9FA;
        border-right: 10px solid #F8F9FA;
        border-left: 10px solid #F8F9FA;
        background: #FFF;
        box-shadow: 0px 8.021px 40.107px 0px rgba(63, 63, 63, 0.10);
      }
    </style>
  </head>
  <body>
    <div class="container">
      <!-- Main content -->
      <div style="padding: 40px 20px 10px; border-radius: 60px 60px 0px 0px; background-color: #E9ECEF;">
        <div style="
            display: flex;
            align-items: center;
            margin-bottom: 40px;
            font-size: 14px;
            font-weight: 400;
            color: #000;
            line-height: normal;
            background-color: #ffffff;
            padding: 15px 17px;
            border-radius: 16px;
            box-shadow: 0px 4px 20px 0px rgba(63, 63, 63, 0.10);
            color: #212529;"
        >
            <div style="margin-right: 16px; flex-shrink: 0;">
              <svg xmlns="http://www.w3.org/2000/svg" width="41" height="40" viewBox="0 0 41 40" fill="none">
                <g clip-path="url(#clip0_9783_54161)">
                <path d="M40.5 0H0.5V40H40.5V0Z" fill="#0645FF"/>
                <path d="M20.3368 6.66602C12.9739 6.66602 7.03314 12.5771 7.00351 19.9401C6.98129 25.9105 10.8776 30.9771 16.2702 32.7031C18.8035 33.5105 21.5813 32.3697 22.7146 29.9623C23.0702 29.2068 23.2702 28.3623 23.2702 27.466V27.2142C23.2702 26.9845 23.0406 26.8216 22.8257 26.9031C22.0035 27.1994 21.1146 27.3549 20.1887 27.3327C16.1887 27.2512 12.9665 23.9253 13.0035 19.9253C13.0405 15.9105 16.3146 12.666 20.3368 12.666C24.3887 12.666 27.6702 15.9475 27.6702 19.9993V27.466C27.6702 28.9697 27.3443 30.3993 26.7665 31.6808C30.885 29.4142 33.6702 25.029 33.6702 19.9993C33.6702 12.6364 27.6998 6.66602 20.3368 6.66602Z" fill="white"/>
                </g>
                <defs>
                <clipPath id="clip0_9783_54161">
                <rect x="0.5" width="40" height="40" rx="8" fill="white"/>
                </clipPath>
                </defs>
              </svg>
            </div>
            <div>
                <strong style="
                  font-size: 14px;
                  font-style: normal;
                  font-weight: 600;
                  ">Your Brand</strong>
                  <p class="mb-0">You’re invited to join as a Group Member for {{brand.name}}!</p>
            </div>
        </div>
      </div>
    </div>
  </body>
</html>`;
