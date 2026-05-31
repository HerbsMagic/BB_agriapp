"use client";

import { useEffect } from "react";

interface PhoneEmailWidgetProps {
  onSuccess: (userJsonUrl: string) => void;
}

export function PhoneEmailWidget({ onSuccess }: PhoneEmailWidgetProps) {
  useEffect(() => {
    // Global listener for sign_in_button_v1.js
    (window as any).phoneEmailListener = function (userObj: { user_json_url: string }) {
      const userJsonUrl = userObj.user_json_url;
      if (userJsonUrl) {
        onSuccess(userJsonUrl);
      }
    };

    const scriptId = "phone-email-script";
    const existingScript = document.getElementById(scriptId);
    if (existingScript) {
      existingScript.remove();
    }

    const script = document.createElement("script");
    script.id = scriptId;
    script.src = "https://www.phone.email/sign_in_button_v1.js";
    script.async = true;
    document.body.appendChild(script);

    return () => {
      delete (window as any).phoneEmailListener;
      const scriptToRemove = document.getElementById(scriptId);
      if (scriptToRemove) {
        scriptToRemove.remove();
      }
    };
  }, [onSuccess]);

  const clientId = process.env.NEXT_PUBLIC_PHONE_EMAIL_CLIENT_ID;

  return (
    <div className="w-full flex justify-center py-2">
      <div 
        className="pe_signin_button" 
        data-client-id={clientId}
      ></div>
    </div>
  );
}
