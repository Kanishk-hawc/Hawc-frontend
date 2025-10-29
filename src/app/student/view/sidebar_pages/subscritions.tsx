import React, { useState, useEffect } from "react";
import { useHistory } from "react-router-dom";
import { FiEye, FiDownload } from "react-icons/fi";
import { useAuth } from "../../../auth/AuthContext"; 
import LoginPanel from "../login";

interface Payment {
  id: number;
  billFor: string;
  issueDate: string;
  dueDate: string;
  total: string;
  status: "Paid" | "Due" | "Cancel";
}

const payments: Payment[] = [
  { id: 4947, billFor: "Premium Two-Teacher Year Subscription", issueDate: "10-05-2023", dueDate: "10-13-2023", total: "₹89,999.00", status: "Due" },
  { id: 4904, billFor: "Standard Year Subscription", issueDate: "06-19-2023", dueDate: "06-26-2023", total: "₹34,990.00", status: "Paid" },
  { id: 4829, billFor: "Premium Two-Teacher Year Subscription", issueDate: "10-04-2022", dueDate: "10-12-2022", total: "₹89,999.00", status: "Paid" },
  { id: 4830, billFor: "Standard Year Subscription", issueDate: "12-04-2022", dueDate: "12-14-2022", total: "₹34,990.00", status: "Paid" },
  { id: 4840, billFor: "Day Pass", issueDate: "12-08-2022", dueDate: "12-22-2022", total: "₹499.00", status: "Cancel" },
  { id: 4844, billFor: "Manual Subscription Adjustments", issueDate: "12-08-2022", dueDate: "12-22-2022", total: "₹99.00", status: "Paid" },
  { id: 4847, billFor: "Automatic Subscription Adjustments", issueDate: "12-08-2022", dueDate: "12-22-2022", total: "₹99.00", status: "Paid" },
  { id: 4748, billFor: "Tiered Subscription", issueDate: "12-08-2022", dueDate: "12-22-2022", total: "₹99.00", status: "Paid" },
];

interface SubscriptionManagementProps {
  isDarkMode?: boolean;
}

const SubscriptionManagement: React.FC<SubscriptionManagementProps> = ({ isDarkMode: propDarkMode }) => {
  const [activeTab, setActiveTab] = useState<"subscriptions" | "paymentHistory">("subscriptions");
  const [internalDarkMode] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const history = useHistory();
  const { isLoggedIn,  } = useAuth(); 

  const darkMode = propDarkMode !== undefined ? propDarkMode : internalDarkMode;

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      document.body.classList.add("dark:bg-gray-900");
    } else {
      document.documentElement.classList.remove("dark");
      document.body.classList.remove("dark:bg-gray-900");
    }
  }, [darkMode]);

  const handleViewPricing = () => history.push("/plan");
  const handleViewPlans = () => history.push("/plan");

  const handleViewInvoice = () => {
    window.open("/sample_invoice.pdf");
  };

  const handleDownloadInvoice = () => {
    const link = document.createElement("a");
    link.href = "/sample_invoice.pdf"; 
    link.download = "sample_invoice.pdf";
    link.click();
  };

  const handleLoginSuccess = () => {
    setShowLogin(false);
  };

  if (!isLoggedIn) {
    return (
      <div className="p-6 max-w-5xl mx-auto dark:bg-transparent dark:text-gray-200 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="bg-white dark:bg-transparent p-8 max-w-md mx-auto">
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-4">
              Access Your Subscriptions
            </h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Please log in to view and manage your subscriptions and payment history.
            </p>
            <button
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
              onClick={() => setShowLogin(true)}
            >
              Log In to Continue
            </button>
            <div className="mt-6">
              <p className="text-gray-500 dark:text-gray-400 text-sm mb-3">
                Don't have an account yet?
              </p>
              <button
                className="px-6 py-2 border border-white text-indigo-600 dark:text-indigo-400 dark:border-indigo-600 rounded-md hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition"
                onClick={handleViewPlans}
              >
                View Plans
              </button>
            </div>
          </div>
        </div>

        <LoginPanel 
          isOpen={showLogin} 
          onClose={() => setShowLogin(false)} 
          onLoginSuccess={handleLoginSuccess}
        />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto dark:bg-transparent dark:text-gray-200 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-sm text-gray-500 dark:text-gray-400">Manage Subscription</h2>
          <h1 className="text-3xl font-semibold text-gray-800 dark:text-white">My Subscriptions</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            {activeTab === "subscriptions"
              ? "Here is list of package/product that you have subscribed."
              : "Here is your payment history of account."}
          </p>
        </div>
        <div className="flex items-center gap-4">
          {activeTab === "subscriptions" && (
            <button
              className="px-4 py-2 border border-indigo-400 text-indigo-600 dark:text-indigo-400 dark:border-indigo-600 rounded-md hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition"
              onClick={handleViewPricing}
            >
              View Pricing
            </button>
          )}
        </div>
      </div>
      
      <div className="flex justify-center border-b border-gray-200 dark:border-gray-700 mb-6">
        <div className="flex">
          {(["subscriptions", "paymentHistory"] as const).map((tab) => (
            <button
              key={tab}
              className={`py-2 px-4 font-medium text-sm ${
                activeTab === tab 
                  ? "text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-400" 
                  : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
              } transition-colors`}
              onClick={() => setActiveTab(tab)}
            >
              {tab === "subscriptions" ? "My Subscriptions" : "Payment History"}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "subscriptions" ? (
        <>
          <div className="border rounded-lg mb-4 p-6 flex justify-between items-center shadow-sm dark:border-gray-700 dark:bg-gray-800/90 bg-white">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold text-indigo-600 dark:text-indigo-400">Premium Two-Teacher Plan</h2>
                <span className="text-xs bg-green-100 text-green-600 dark:bg-green-900/50 dark:text-green-400 px-2 py-1 rounded-full">Active</span>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Subscription ID: 100394949</p>

              <div className="grid grid-cols-2 gap-6 mt-4 text-sm">
                <p><span className="font-semibold text-gray-700 dark:text-gray-300">Started On:</span> Oct 12, 2023</p>
                <p><span className="font-semibold text-gray-700 dark:text-gray-300">Recurring:</span> Yes</p>
                <p><span className="font-semibold text-gray-700 dark:text-gray-300">Price:</span> ₹89,999.00/year</p>
                <p><span className="font-semibold text-gray-700 dark:text-gray-300">Access:</span> Unlimited</p>
              </div>
            </div>

            <div className="text-right">
              <div className="flex items-center justify-end gap-2 text-sm text-gray-500 dark:text-gray-400">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="hidden" defaultChecked />
                  <div className="w-10 h-5 bg-indigo-200 dark:bg-indigo-800 rounded-full relative">
                    <div className="absolute left-1 top-1 w-3 h-3 bg-white rounded-full transition-transform duration-200 translate-x-5"></div>
                  </div>
                  Auto Renew
                </label>
              </div>
              <button className="mt-4 px-4 py-2 bg-indigo-600 dark:bg-indigo-700 text-white rounded-md hover:bg-indigo-700 dark:hover:bg-indigo-800 transition-colors">
                Change Plan
              </button>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Next Billing on Oct 11, 2024</p>
            </div>
          </div>
          
          <div className="border rounded-lg mb-4 p-6 flex justify-between items-center shadow-sm dark:border-gray-700 dark:bg-gray-800/90 bg-white">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold text-indigo-600 dark:text-indigo-400">Standard Plan</h2>
                <span className="text-xs bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-400 px-2 py-1 rounded-full">Expired</span>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Subscription ID: 100142725</p>

              <div className="grid grid-cols-2 gap-6 mt-4 text-sm">
                <p><span className="font-semibold text-gray-700 dark:text-gray-300">Started On:</span> Oct 12, 2022</p>
                <p><span className="font-semibold text-gray-700 dark:text-gray-300">Recurring:</span> Yes</p>
                <p><span className="font-semibold text-gray-700 dark:text-gray-300">Price:</span> ₹34,990.00/year</p>
                <p><span className="font-semibold text-gray-700 dark:text-gray-300">Access:</span> Up to 10 Members</p>
              </div>
            </div>

            <div className="text-right">
              <div className="flex items-center justify-end gap-2 text-sm text-gray-500 dark:text-gray-400">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="hidden" />
                  <div className="w-10 h-5 bg-gray-200 dark:bg-gray-700 rounded-full relative">
                    <div className="absolute left-1 top-1 w-3 h-3 bg-white rounded-full transition-transform duration-200"></div>
                  </div>
                  Auto Renew
                </label>
              </div>
              <button className="mt-4 px-4 py-2 border border-indigo-400 dark:border-indigo-600 text-indigo-600 dark:text-indigo-400 rounded-md hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors">
                Renew Plan
              </button>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">You can renew the plan anytime.</p>
            </div>
          </div>
          
          <div className="border rounded-lg p-6 flex justify-between items-center shadow-sm dark:border-gray-700 dark:bg-gray-800/90 bg-white">
            <div>
              <h2 className="text-lg font-semibold text-gray-800 dark:text-white">We're here to help you!</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Ask a question or file a support ticket or report an issue. Our team support team will get back to you by email.
              </p>
            </div>
            <button className="px-4 py-2 border border-indigo-400 dark:border-indigo-600 text-indigo-600 dark:text-indigo-400 rounded-md hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors">
              Get Support Now
            </button>
          </div>
        </>
      ) : (
        <div className="overflow-x-auto shadow-md rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/90">
          <table className="w-full text-sm text-left text-gray-700 dark:text-gray-300">
            <thead className="bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 uppercase text-xs">
              <tr>
                <th className="px-6 py-3">#</th>
                <th className="px-6 py-3">Bill For</th>
                <th className="px-6 py-3">Issue Date</th>
                <th className="px-6 py-3">Due Date</th>
                <th className="px-6 py-3">Total</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id} className="border-b hover:bg-gray-50 dark:hover:bg-gray-700/50 dark:border-gray-700">
                  <td className="px-6 py-3 text-indigo-600 dark:text-indigo-400 font-medium">{payment.id}</td>
                  <td className="px-6 py-3">{payment.billFor}</td>
                  <td className="px-6 py-3">{payment.issueDate}</td>
                  <td className="px-6 py-3">{payment.dueDate}</td>
                  <td className="px-6 py-3 font-medium">{payment.total}</td>
                  <td className="px-6 py-3">
                    <span
                      className={`font-semibold ${
                        payment.status === "Paid"
                          ? "text-green-500 dark:text-green-400"
                          : payment.status === "Due"
                          ? "text-yellow-500 dark:text-yellow-400"
                          : "text-red-500 dark:text-red-400"
                      }`}
                    >
                      ● {payment.status}
                    </span>
                  </td>
                  <td className="px-6 py-3">
                    <div className="flex space-x-3">
                      <button
                        className="text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors"
                        onClick={handleViewInvoice}
                      >
                        <FiEye size={18} />
                      </button>
                      <button
                        className="text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-300 transition-colors"
                        onClick={handleDownloadInvoice}
                      >
                        <FiDownload size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default SubscriptionManagement;