import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export const metadata = {
  title: "Privacy Policy | BioBrahma",
  description: "Privacy Policy and Data Handling for the BioBrahma Sugarcane App.",
};

export default function PrivacyPolicyPage() {
  const lastUpdated = new Date().toLocaleDateString("en-US", { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 selection:bg-green-200">
      {/* Header */}
      <header className="bg-[#1e4632] text-white py-6 sticky top-0 z-10 shadow-md">
        <div className="max-w-4xl mx-auto px-6 flex items-center gap-4">
          <Link href="/" className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-green-400" />
            <h1 className="text-xl font-bold tracking-wide">Privacy Policy</h1>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 md:p-12 space-y-10">
          
          <div className="border-b border-slate-100 pb-6">
            <h2 className="text-3xl font-black text-[#1e4632] mb-2">BioBrahma Privacy Policy</h2>
            <p className="text-sm text-slate-500 font-medium">Last Updated: {lastUpdated}</p>
          </div>

          <section className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900 border-l-4 border-green-500 pl-3">1. Introduction</h3>
            <p className="text-slate-600 leading-relaxed">
              Welcome to <strong>[Company Name]</strong> ("we," "our," or "us"). We are committed to protecting your privacy and ensuring the security of your personal data. This Privacy Policy outlines our practices regarding the collection, use, processing, and protection of your information when you use the BioBrahma Agritech SaaS application ("App") and our website (<strong>[Website URL]</strong>).
            </p>
            <p className="text-slate-600 leading-relaxed">
              This policy has been designed to strictly comply with the <strong>Digital Personal Data Protection Act, 2023 (DPDPA)</strong> of India and aligns with global privacy best practices, including <strong>ISO/IEC 27701 Privacy Information Management System (PIMS)</strong> principles.
            </p>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900 border-l-4 border-green-500 pl-3">2. Scope of Policy</h3>
            <p className="text-slate-600 leading-relaxed">
              This Privacy Policy applies to all users (collectively, "Data Principals") of the BioBrahma platform, including farmers, crop advisors, and project managers. It governs any personal data processed by us (acting as the "Data Fiduciary") during your interaction with our services.
            </p>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900 border-l-4 border-green-500 pl-3">3. Definitions</h3>
            <ul className="list-disc list-inside space-y-2 text-slate-600 ml-4">
              <li><strong className="text-slate-800">Data Principal:</strong> The individual to whom the personal data relates (e.g., You).</li>
              <li><strong className="text-slate-800">Data Fiduciary:</strong> The entity determining the purpose and means of processing personal data (e.g., [Company Name]).</li>
              <li><strong className="text-slate-800">Data Processor:</strong> Any entity processing personal data on behalf of the Data Fiduciary.</li>
              <li><strong className="text-slate-800">Personal Data:</strong> Any data about an individual who is identifiable by or in relation to such data.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900 border-l-4 border-green-500 pl-3">4. Information We Collect</h3>
            <p className="text-slate-600 leading-relaxed">To provide our agritech advisory and plot management services, we collect the following categories of Personal Data:</p>
            <ul className="list-disc list-inside space-y-2 text-slate-600 ml-4">
              <li><strong className="text-slate-800">Identity & Contact Data:</strong> Full Name, Phone Number.</li>
              <li><strong className="text-slate-800">Location & Farm Data:</strong> Plot Locations (Village, Taluka, District, Pincode, GPS), Farm Size, Crop Variety.</li>
              <li><strong className="text-slate-800">Agronomic Data:</strong> Soil/Water Reports, crop health scores, and plantation dates.</li>
              <li><strong className="text-slate-800">Communication Data:</strong> Chat histories and messages exchanged with Project Managers (PM) or Crop Advisors.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900 border-l-4 border-green-500 pl-3">5. Sensitive Personal Data Handling</h3>
            <p className="text-slate-600 leading-relaxed">
              Under the current scope of our services, BioBrahma <strong>does not</strong> collect highly sensitive personal data (such as financial data, biometric data, or health records). We do not process internal or external payments. No credit card, UPI, or banking information is collected by our systems.
            </p>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900 border-l-4 border-green-500 pl-3">6. Purpose of Data Processing</h3>
            <p className="text-slate-600 leading-relaxed">We adhere strictly to the principle of Purpose Limitation. Your data is processed exclusively for:</p>
            <ul className="list-disc list-inside space-y-2 text-slate-600 ml-4">
              <li><strong>Service Delivery:</strong> To manage your account and generate your 280-day Sugarcane Agronomy Schedule.</li>
              <li><strong>Advisory Services:</strong> To allow crop advisors to review your soil reports and provide tailored guidance.</li>
              <li><strong>Legal Compliance:</strong> To comply with applicable Indian laws, including the DPDPA 2023.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900 border-l-4 border-green-500 pl-3">7. Consent & Withdrawal</h3>
            <p className="text-slate-600 leading-relaxed">
              By ticking the consent box during signup, you affirmatively agree to this Policy. You may withdraw your consent for data processing at any time by contacting our Grievance Officer. However, withdrawing consent will mean we can no longer provide you with the BioBrahma advisory services.
            </p>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900 border-l-4 border-green-500 pl-3">8. Third-Party Services and Processors</h3>
            <p className="text-slate-600 leading-relaxed">
              We do not sell, rent, or trade your personal data. We engage the following Data Processors to operate our platform:
            </p>
            <ul className="list-disc list-inside space-y-2 text-slate-600 ml-4">
              <li><strong>Supabase:</strong> For secure user authentication and database hosting.</li>
              <li><strong>Vercel:</strong> For web application hosting.</li>
              <li><strong>Indian Postal API:</strong> To resolve Village/Taluka location data from pincodes dynamically.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900 border-l-4 border-green-500 pl-3">9. Data Retention and Deletion</h3>
            <p className="text-slate-600 leading-relaxed">
              We retain your data only for as long as your account is active, or as required for standard legal retention periods (typically up to 180 days post-account deletion for security trails). Upon expiry, data is securely and permanently erased.
            </p>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900 border-l-4 border-green-500 pl-3">10. User Rights under DPDP Act</h3>
            <p className="text-slate-600 leading-relaxed">As a Data Principal, you are guaranteed the following rights:</p>
            <ul className="list-disc list-inside space-y-2 text-slate-600 ml-4">
              <li><strong>Right to Access:</strong> Request a summary of personal data being processed.</li>
              <li><strong>Right to Correction & Erasure:</strong> Request corrections or deletion of your account.</li>
              <li><strong>Right to Grievance Redressal:</strong> Register complaints regarding your data.</li>
              <li><strong>Right to Nominate:</strong> Nominate another individual to exercise your rights in the event of death/incapacity.</li>
            </ul>
          </section>

          <section className="space-y-4 pt-6 border-t border-slate-100">
            <h3 className="text-xl font-bold text-slate-900">11. Contact & Grievance Officer</h3>
            <p className="text-slate-600 leading-relaxed">
              In accordance with the DPDP Act 2023, we have appointed a Grievance Officer to address your privacy concerns. We commit to acknowledging your grievance within 24 hours.
            </p>
            <div className="bg-slate-50 p-4 rounded-md border border-slate-200 mt-4 text-sm text-slate-700 space-y-2">
              <p><strong>Name / Designation:</strong> [Insert Name / Title]</p>
              <p><strong>Company:</strong> [Company Name]</p>
              <p><strong>Email:</strong> [Insert Grievance Officer Email]</p>
              <p><strong>Address:</strong> [Insert Company Address]</p>
            </div>
          </section>

        </div>
      </main>
    </div>
  );
}
