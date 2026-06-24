import React, { useState, useRef } from "react";
import { 
  ShieldCheck, Sparkles, Star, Award, CheckCircle, Flame, 
  Code, Copy, Check, ExternalLink, Info, ChevronRight, ChevronLeft, 
  Send, Smartphone, Mail, Car, HelpCircle, DollarSign, ArrowRight
} from "lucide-react";
import { EventConfig, Lead } from "../types";

interface LeadFormProps {
  currentEvent: EventConfig;
  onSubmitSuccess?: (lead: Lead) => void;
}

export default function LeadForm({ currentEvent, onSubmitSuccess }: LeadFormProps) {
  const [integrationTab, setIntegrationTab] = useState<"native" | "torq">("native");
  const [copied, setCopied] = useState(false);
  
  // Custom Form States
  const [formStep, setFormStep] = useState<1 | 2 | 3 | "success">(1);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    vehicleYear: "",
    vehicleMake: "",
    vehicleModel: "",
    serviceType: "Color Change Wrap",
    estimatedBudget: "$3k - $5k",
    additionalDetails: ""
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [targetEnv, setTargetEnv] = useState<"dev" | "prod">("prod"); // Default to 'prod' (Live Production) so it works out of the box on external domains!
  const [customPublicUrl, setCustomPublicUrl] = useState(""); // Support manual input of their custom deployed server domain (e.g. Cloud Run)

  const getPublicBaseUrl = () => {
    if (customPublicUrl.trim()) {
      return customPublicUrl.trim().replace(/\/$/, ""); // Strip trailing slash if present
    }
    if (typeof window === "undefined") return "https://whiterabbitwraps.com";
    let origin = window.location.origin;
    if (targetEnv === "prod") {
      if (origin.includes("-dev-")) {
        origin = origin.replace("-dev-", "-pre-");
      }
    } else {
      if (origin.includes("-pre-")) {
        origin = origin.replace("-pre-", "-dev-");
      }
    }
    return origin;
  };

  const appBaseUrl = getPublicBaseUrl();

  // Form Submission Handler
  const handleNextStep = () => {
    const stepErrors: Record<string, string> = {};
    
    if (formStep === 1) {
      if (!formData.firstName.trim()) stepErrors.firstName = "First name is required";
      if (!formData.lastName.trim()) stepErrors.lastName = "Last name is required";
      if (!formData.email.trim()) {
        stepErrors.email = "Email address is required";
      } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        stepErrors.email = "Please enter a valid email address";
      }
      if (!formData.phone.trim()) stepErrors.phone = "Phone number is required";
    } else if (formStep === 2) {
      if (!formData.vehicleYear.trim()) stepErrors.vehicleYear = "Year is required";
      if (!formData.vehicleMake.trim()) stepErrors.vehicleMake = "Make is required";
      if (!formData.vehicleModel.trim()) stepErrors.vehicleModel = "Model is required";
    }
    
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
    } else {
      setErrors({});
      setFormStep((prev) => (prev === 1 ? 2 : 3) as any);
    }
  };

  const handlePrevStep = () => {
    setErrors({});
    setFormStep((prev) => (prev === 3 ? 2 : 1) as any);
  };

  const handleNativeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError("");

    const combinedName = `${formData.firstName.trim()} ${formData.lastName.trim()}`;

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: combinedName,
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          vehicleYear: formData.vehicleYear.trim(),
          vehicleMake: formData.vehicleMake.trim(),
          vehicleModel: formData.vehicleModel.trim(),
          serviceType: formData.serviceType,
          additionalDetails: formData.additionalDetails.trim(),
          estimatedBudget: formData.estimatedBudget,
          eventSlug: currentEvent.slug,
          eventName: currentEvent.name
        })
      });

      if (!response.ok) {
        throw new Error("Failed to submit lead to server.");
      }

      const savedLead = await response.json();
      
      // Notify parent app
      if (onSubmitSuccess) {
        onSubmitSuccess(savedLead);
      }

      // Transition to success step
      setFormStep("success");
    } catch (err: any) {
      console.error(err);
      setSubmitError(err.message || "An unexpected error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      vehicleYear: "",
      vehicleMake: "",
      vehicleModel: "",
      serviceType: "Color Change Wrap",
      estimatedBudget: "$3k - $5k",
      additionalDetails: ""
    });
    setFormStep(1);
    setErrors({});
    setSubmitError("");
  };

  // Elementor Code Template: Free Custom Form (Sleek multi-step, self-contained HTML/CSS/JS)
  const nativeElementorCode = `<!-- White Rabbit Wraps - Free Premium Interactive Form [Campaign: ${currentEvent.name}] -->
<div class="wr-quote-widget" style="background: #ffffff; color: #1e293b; font-family: 'Inter', system-ui, sans-serif; border-radius: 24px; border: 1px solid #e2e8f0; max-width: 1100px; margin: 40px auto; padding: 0; overflow: hidden; box-shadow: 0 20px 40px rgba(0, 0, 0, 0.04); position: relative;">
  <div style="position: absolute; top: -100px; right: -100px; width: 300px; height: 300px; background: radial-gradient(circle, rgba(41, 161, 149, 0.06) 0%, rgba(255, 255, 255, 0) 70%); border-radius: 50%; pointer-events: none;"></div>
  
  <div class="wr-grid-split" style="display: grid; grid-template-columns: 1fr;">
    <!-- Brand Value Prop Side -->
    <div class="wr-brand-prop" style="background: #f8fafc; padding: 48px 40px; border-bottom: 1px solid #e2e8f0;">
      <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 24px;">
        <div style="width: 42px; height: 42px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #29A195 0%, #6F109E 100%); padding: 8px;">
          <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%; color: white;">
            <path d="M45.1 36.2C41.2 26.5 44.5 12.8 45.4 7.5C45.6 6.1 47.4 5.4 48.4 6.5C52.2 11.2 50.8 22.1 47.5 32.2c-.3 1-.8 2-1.4 2.8-.2.2-.6.4-1 .2z" fill="currentColor"/>
            <path d="M50.2 38.5C48.5 29.8 53.2 16.5 55.4 11.5C56.1 10.1 58.1 10.1 58.8 11.5C61.5 16.8 58.8 26.5 53.5 35.8c-.4.8-1 1.5-1.8 2-.6.5-1.2.2-1.5-.3z" fill="currentColor"/>
            <path d="M48.2 38.5c-4.2.2-8.5 2.1-11.2 5.5-2.8 3.5-3.8 8.1-3.1 12.6c.5 3.5-1 6.8-3.8 9-2.5 2-2.1 5.8 1 7.2c2.5 1.1 5.4.5 7.2-1.5c1.8-2 4.5-2.8 7.1-2.2c4.2.9 8.5-1.2 10.1-5.2c1.2-3 3.8-5.1 7.1-5.5c4.5-.5 7.2-4.5 6.1-8.8c-.8-3.1.2-6.5 2.5-8.8c2.8-2.8 1.8-7.5-2.2-8.8c-2.8-.9-5.1-.2-7.1 1.8c-2 2-4.8 2.8-7.5 2.2c-2.1-.5-4.2-.2-6.3.5z" fill="currentColor"/>
            <path d="M40.5 71.5c.5.8 1.5 1.2 2.5 1.2h10c1.5 0 2.5-1 2.5-2.5s-1-2.5-2.5-2.5h-10c-1.5 0-2.5 1-2.5 2.5c0 .5.2 1 .5 1.3z" fill="currentColor"/>
          </svg>
        </div>
        <div>
          <span style="font-weight: 900; font-size: 15px; color: #0f172a; display: block; line-height: 1.1; letter-spacing: 0.5px; text-transform: uppercase;">WHITE RABBIT <span style="color: #29A195;">WRAPS</span></span>
          <span style="font-size: 8px; color: #64748b; font-family: monospace; letter-spacing: 1px; text-transform: uppercase; font-weight: bold; display: block; margin-top: 1px;">Premium Restyling Studio</span>
        </div>
      </div>
      
      <div style="display: inline-flex; align-items: center; gap: 8px; background: rgba(41, 161, 149, 0.08); border: 1px solid rgba(41, 161, 149, 0.15); color: #29A195; padding: 4px 10px; border-radius: 9999px; font-size: 10px; font-weight: bold; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 16px;">
        ⚡ Premium Car Wrap & PPF Restyling
      </div>
      
      <h2 style="font-size: 34px; font-weight: 900; line-height: 1.15; margin: 0 0 12px 0; color: #0f172a; letter-spacing: -0.5px; text-transform: uppercase;">
        Transform Your Vehicle. <br/><span style="background: linear-gradient(135deg, #29A195 0%, #6F109E 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">Elevate Your Style.</span>
      </h2>
      <p style="font-size: 14px; color: #64748b; line-height: 1.5; margin: 0 0 28px 0; max-width: 480px;">
        White Rabbit Wraps provides world-class customization. Fill out our instant estimation request for a prompt quote.
      </p>
      
      <!-- Mini Trust Badges -->
      <div style="display: flex; gap: 20px; flex-wrap: wrap;">
        <div style="display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: bold; color: #334155;">
          <span style="color: #29A195; font-size: 14px;">✓</span> Elite Materials
        </div>
        <div style="display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: bold; color: #334155;">
          <span style="color: #29A195; font-size: 14px;">✓</span> Microscopic Precision
        </div>
        <div style="display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: bold; color: #334155;">
          <span style="color: #29A195; font-size: 14px;">✓</span> Studio Warranty
        </div>
      </div>
    </div>

    <!-- Active Form Area -->
    <div style="padding: 40px; background: #ffffff; min-height: 480px; display: flex; flex-direction: column; justify-content: space-between;">
      
      <!-- Progress Bar Tracker -->
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 30px;">
        <div id="wr-step-indicator-1" class="wr-step-indicator active-step" style="font-size: 11px; font-weight: bold; color: #29A195; text-transform: uppercase; letter-spacing: 1px; display: flex; align-items: center; gap: 6px;">
          <span style="width: 20px; height: 20px; border-radius: 50%; background: #29A195; color: white; display: inline-flex; align-items: center; justify-content: center; font-size: 10px;">1</span> Contact
        </div>
        <div style="flex-1; height: 1px; background: #cbd5e1; margin: 0 15px;"></div>
        <div id="wr-step-indicator-2" class="wr-step-indicator" style="font-size: 11px; font-weight: bold; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; display: flex; align-items: center; gap: 6px;">
          <span style="width: 20px; height: 20px; border-radius: 50%; background: #e2e8f0; color: #64748b; display: inline-flex; align-items: center; justify-content: center; font-size: 10px;">2</span> Vehicle
        </div>
        <div style="flex-1; height: 1px; background: #cbd5e1; margin: 0 15px;"></div>
        <div id="wr-step-indicator-3" class="wr-step-indicator" style="font-size: 11px; font-weight: bold; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; display: flex; align-items: center; gap: 6px;">
          <span style="width: 20px; height: 20px; border-radius: 50%; background: #e2e8f0; color: #64748b; display: inline-flex; align-items: center; justify-content: center; font-size: 10px;">3</span> Options
        </div>
      </div>

      <!-- Main Form Element -->
      <form id="wr-elementor-form" style="margin: 0; padding: 0;">
        <div style="min-height: 250px;">
          
          <!-- Step 1 Layout -->
          <div id="wr-step-1" class="wr-form-section">
            <h3 style="font-size: 16px; font-weight: bold; margin: 0 0 15px 0; color: #0f172a;">Contact Information</h3>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 15px;">
              <div>
                <label style="display: block; font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px; color: #475569; margin-bottom: 6px;">First Name *</label>
                <input type="text" id="wr-first-name" placeholder="John" style="width: 100%; border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px 14px; font-size: 14px; outline: none; box-sizing: border-box;" required />
              </div>
              <div>
                <label style="display: block; font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px; color: #475569; margin-bottom: 6px;">Last Name *</label>
                <input type="text" id="wr-last-name" placeholder="Doe" style="width: 100%; border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px 14px; font-size: 14px; outline: none; box-sizing: border-box;" required />
              </div>
            </div>
            <div style="margin-bottom: 15px;">
              <label style="display: block; font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px; color: #475569; margin-bottom: 6px;">Email Address *</label>
              <input type="email" id="wr-email" placeholder="john@example.com" style="width: 100%; border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px 14px; font-size: 14px; outline: none; box-sizing: border-box;" required />
            </div>
            <div>
              <label style="display: block; font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px; color: #475569; margin-bottom: 6px;">Phone Number *</label>
              <input type="tel" id="wr-phone" placeholder="(555) 000-0000" style="width: 100%; border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px 14px; font-size: 14px; outline: none; box-sizing: border-box;" required />
            </div>
          </div>

          <!-- Step 2 Layout -->
          <div id="wr-step-2" class="wr-form-section" style="display: none;">
            <h3 style="font-size: 16px; font-weight: bold; margin: 0 0 15px 0; color: #0f172a;">Vehicle Details</h3>
            <div style="margin-bottom: 15px;">
              <label style="display: block; font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px; color: #475569; margin-bottom: 6px;">Vehicle Year *</label>
              <input type="text" id="wr-vehicle-year" placeholder="e.g. 2024" style="width: 100%; border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px 14px; font-size: 14px; outline: none; box-sizing: border-box;" />
            </div>
            <div style="margin-bottom: 15px;">
              <label style="display: block; font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px; color: #475569; margin-bottom: 6px;">Vehicle Make *</label>
              <input type="text" id="wr-vehicle-make" placeholder="e.g. Porsche" style="width: 100%; border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px 14px; font-size: 14px; outline: none; box-sizing: border-box;" />
            </div>
            <div>
              <label style="display: block; font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px; color: #475569; margin-bottom: 6px;">Vehicle Model *</label>
              <input type="text" id="wr-vehicle-model" placeholder="e.g. 911 GT3" style="width: 100%; border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px 14px; font-size: 14px; outline: none; box-sizing: border-box;" />
            </div>
          </div>

          <!-- Step 3 Layout -->
          <div id="wr-step-3" class="wr-form-section" style="display: none;">
            <h3 style="font-size: 16px; font-weight: bold; margin: 0 0 15px 0; color: #0f172a;">Project Customization</h3>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 15px;">
              <div>
                <label style="display: block; font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px; color: #475569; margin-bottom: 6px;">Service Type</label>
                <select id="wr-service-type" style="width: 100%; border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px 14px; font-size: 14px; background: white; outline: none; box-sizing: border-box;">
                  <option>Color Change Wrap</option>
                  <option>PPF (Paint Protection Film)</option>
                  <option>Ceramic Coating</option>
                  <option>Window Tinting</option>
                  <option>Chrome Delete / Accent Trim</option>
                  <option>Commercial Wrap / Fleet</option>
                  <option>Other Service</option>
                </select>
              </div>
              <div>
                <label style="display: block; font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px; color: #475569; margin-bottom: 6px;">Estimated Budget</label>
                <select id="wr-budget" style="width: 100%; border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px 14px; font-size: 14px; background: white; outline: none; box-sizing: border-box;">
                  <option>Under $1k</option>
                  <option>$1k - $3k</option>
                  <option>$3k - $5k</option>
                  <option>$5k+</option>
                </select>
              </div>
            </div>
            <div>
              <label style="display: block; font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px; color: #475569; margin-bottom: 6px;">Additional Details (Optional)</label>
              <textarea id="wr-details" placeholder="Tell us more about your ideas, custom material choices, or specific parts you'd like wrapped..." style="width: 100%; border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px 14px; font-size: 14px; outline: none; min-height: 80px; font-family: inherit; box-sizing: border-box; resize: none;"></textarea>
            </div>
          </div>

          <!-- Success Screen -->
          <div id="wr-success-screen" style="display: none; text-align: center; padding: 30px 10px;">
            <div style="width: 56px; height: 56px; border-radius: 50%; background: #29A195; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 20px; color: white; font-size: 28px;">✓</div>
            <h3 style="font-size: 20px; font-weight: 900; color: #0f172a; margin: 0 0 8px 0; text-transform: uppercase;">Estimate Request Received!</h3>
            <p style="font-size: 14px; color: #64748b; line-height: 1.5; margin: 0 0 25px 0;">Our wrapping specialists are preparing your custom quote. We will contact you shortly to lock in your specs.</p>
            <button type="button" onclick="resetWrForm()" style="background: #f1f5f9; border: 1px solid #e2e8f0; color: #475569; font-weight: 700; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; padding: 10px 20px; border-radius: 10px; cursor: pointer; transition: all 0.2s;">Submit Another Quote</button>
          </div>

        </div>

        <!-- Navigation Buttons -->
        <div id="wr-navigation-bar" style="display: flex; align-items: center; justify-content: space-between; border-top: 1px solid #f1f5f9; pt: 20px; margin-top: 25px; padding-top: 20px;">
          <button type="button" id="wr-prev-btn" style="background: transparent; border: none; font-size: 13px; font-weight: bold; color: #64748b; cursor: pointer; display: none; align-items: center; gap: 6px; padding: 8px 0;">
            ← Back
          </button>
          <div style="flex-1"></div>
          <button type="button" id="wr-next-btn" style="background: #29A195; border: none; color: white; font-weight: bold; font-size: 13px; padding: 12px 24px; border-radius: 12px; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; transition: background 0.2s;">
            Continue →
          </button>
          <button type="submit" id="wr-submit-btn" style="background: linear-gradient(135deg, #29A195 0%, #6F109E 100%); border: none; color: white; font-weight: bold; font-size: 13px; padding: 12px 24px; border-radius: 12px; cursor: pointer; display: none; align-items: center; gap: 8px; transition: opacity 0.2s;">
            Submit Free Quote Request ⚡
          </button>
        </div>
      </form>

      <!-- Connection Error Alert -->
      <div id="wr-error-alert" style="display: none; background: #fef2f2; border: 1px solid #fca5a5; color: #991b1b; padding: 12px; border-radius: 10px; font-size: 12px; font-weight: 500; margin-top: 15px; text-align: left;"></div>
    </div>
  </div>
</div>

<style>
  @media (min-width: 768px) {
    .wr-grid-split { grid-template-columns: 0.9fr 1.1fr !important; }
    .wr-brand-prop { border-bottom: none !important; border-right: 1px solid #e2e8f0 !important; }
  }
  .wr-quote-widget input:focus, .wr-quote-widget select:focus, .wr-quote-widget textarea:focus {
    border-color: #29A195 !important;
    box-shadow: 0 0 0 3px rgba(41, 161, 149, 0.15) !important;
  }
</style>

<script>
  let currentWrStep = 1;

  const wrStepIndicators = [
    document.getElementById('wr-step-indicator-1'),
    document.getElementById('wr-step-indicator-2'),
    document.getElementById('wr-step-indicator-3')
  ];

  function updateWrNavigation() {
    // Hide all steps
    document.getElementById('wr-step-1').style.display = 'none';
    document.getElementById('wr-step-2').style.display = 'none';
    document.getElementById('wr-step-3').style.display = 'none';
    
    // Show current step
    document.getElementById('wr-step-' + currentWrStep).style.display = 'block';

    // Back button visibility
    const prevBtn = document.getElementById('wr-prev-btn');
    if (currentWrStep > 1) {
      prevBtn.style.display = 'inline-flex';
    } else {
      prevBtn.style.display = 'none';
    }

    // Next vs Submit Button visibility
    const nextBtn = document.getElementById('wr-next-btn');
    const submitBtn = document.getElementById('wr-submit-btn');
    if (currentWrStep === 3) {
      nextBtn.style.display = 'none';
      submitBtn.style.display = 'inline-flex';
    } else {
      nextBtn.style.display = 'inline-flex';
      submitBtn.style.display = 'none';
    }

    // Step indicators highlight
    wrStepIndicators.forEach((indicator, index) => {
      const stepNum = index + 1;
      const circle = indicator.querySelector('span');
      if (stepNum === currentWrStep) {
        indicator.style.color = '#29A195';
        circle.style.background = '#29A195';
        circle.style.color = 'white';
      } else if (stepNum < currentWrStep) {
        indicator.style.color = '#0f172a';
        circle.style.background = '#0f172a';
        circle.style.color = 'white';
      } else {
        indicator.style.color = '#94a3b8';
        circle.style.background = '#e2e8f0';
        circle.style.color = '#64748b';
      }
    });
  }

  // Next Step Action Validation
  document.getElementById('wr-next-btn').addEventListener('click', () => {
    if (currentWrStep === 1) {
      const firstName = document.getElementById('wr-first-name').value.trim();
      const lastName = document.getElementById('wr-last-name').value.trim();
      const email = document.getElementById('wr-email').value.trim();
      const phone = document.getElementById('wr-phone').value.trim();
      
      if (!firstName || !lastName || !email || !phone) {
        alert('Please fill out all required fields.');
        return;
      }
      if (!email.includes('@')) {
        alert('Please enter a valid email address.');
        return;
      }
    } else if (currentWrStep === 2) {
      const year = document.getElementById('wr-vehicle-year').value.trim();
      const make = document.getElementById('wr-vehicle-make').value.trim();
      const model = document.getElementById('wr-vehicle-model').value.trim();
      
      if (!year || !make || !model) {
        alert('Please provide your vehicle details.');
        return;
      }
    }

    currentWrStep++;
    updateWrNavigation();
  });

  document.getElementById('wr-prev-btn').addEventListener('click', () => {
    if (currentWrStep > 1) {
      currentWrStep--;
      updateWrNavigation();
    }
  });

  // Submit Free Quote Form Action
  document.getElementById('wr-elementor-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errorAlert = document.getElementById('wr-error-alert');
    const submitBtn = document.getElementById('wr-submit-btn');
    errorAlert.style.display = 'none';
    submitBtn.disabled = true;
    submitBtn.style.opacity = '0.6';

    const firstName = document.getElementById('wr-first-name').value.trim();
    const lastName = document.getElementById('wr-last-name').value.trim();
    const email = document.getElementById('wr-email').value.trim();
    const phone = document.getElementById('wr-phone').value.trim();
    const vehicleYear = document.getElementById('wr-vehicle-year').value.trim();
    const vehicleMake = document.getElementById('wr-vehicle-make').value.trim();
    const vehicleModel = document.getElementById('wr-vehicle-model').value.trim();
    const serviceType = document.getElementById('wr-service-type').value;
    const estimatedBudget = document.getElementById('wr-budget').value;
    const additionalDetails = document.getElementById('wr-details').value.trim();

    const payload = {
      name: firstName + ' ' + lastName,
      email: email,
      phone: phone,
      vehicleYear: vehicleYear,
      vehicleMake: vehicleMake,
      vehicleModel: vehicleModel,
      serviceType: serviceType,
      estimatedBudget: estimatedBudget,
      additionalDetails: additionalDetails,
      eventSlug: "${currentEvent.slug}",
      eventName: "${currentEvent.name}"
    };

    try {
      const response = await fetch('${appBaseUrl}/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error('Connection failed. Server returned status ' + response.status);
      }

      // Show Success Screen
      document.getElementById('wr-step-1').style.display = 'none';
      document.getElementById('wr-step-2').style.display = 'none';
      document.getElementById('wr-step-3').style.display = 'none';
      document.getElementById('wr-success-screen').style.display = 'block';
      document.getElementById('wr-navigation-bar').style.display = 'none';
    } catch (err) {
      console.error(err);
      errorAlert.textContent = 'Oops! ' + err.message + '. Please ensure your server is active and try again.';
      errorAlert.style.display = 'block';
    } finally {
      submitBtn.disabled = false;
      submitBtn.style.opacity = '1';
    }
  });

  function resetWrForm() {
    document.getElementById('wr-elementor-form').reset();
    currentWrStep = 1;
    document.getElementById('wr-success-screen').style.display = 'none';
    document.getElementById('wr-navigation-bar').style.display = 'flex';
    updateWrNavigation();
  }
</script>`;

  // Legacy TorqCRM tracking code
  const torqIframeUrl = `https://link.torqcrm.com/widget/form/h6zxc88sHvjZVlEhRUFZ?source=${encodeURIComponent(currentEvent.name)}&event_campaign=${currentEvent.slug}`;
  const torqElementorCode = `<!-- White Rabbit Wraps - TorqCRM Lead Form [Campaign: ${currentEvent.name}] -->
<div class="wr-quote-wrapper" style="background: #ffffff; color: #1f2937; padding: 50px 20px; border-radius: 20px; border: 1px solid #e5e7eb; max-width: 1200px; margin: 0 auto; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.05);">
  <div style="padding: 10px; min-height: 700px;">
    <iframe
      src="${torqIframeUrl}"
      style="width:100%; height:820px; border:none; border-radius:8px;"
      id="inline-h6zxc88sHvjZVlEhRUFZ"
      title="Website Request Quote - Form"
    ></iframe>
  </div>
</div>
<script src="https://link.torqcrm.com/js/form_embed.js"></script>`;

  const copyElementorCode = async () => {
    try {
      const codeToCopy = integrationTab === "native" ? nativeElementorCode : torqElementorCode;
      await navigator.clipboard.writeText(codeToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error("Failed to copy code block:", err);
    }
  };

  return (
    <div className="space-y-12" id="lead-form-view">
      
      {/* EXPORT AND COPY NOTIFICATION BANNER (FOR ADMIN/ISIAH USE) */}
      <div className="bg-neutral-50 border border-neutral-200/80 rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-md">
        <div className="flex items-start gap-3 w-full">
          <div className="p-2 bg-[#29A195]/10 text-[#29A195] rounded-xl shrink-0 mt-0.5">
            <Code className="h-5 w-5" />
          </div>
          <div className="w-full">
            <span className="text-xs font-bold text-neutral-800 uppercase tracking-wider block">Elementor Integration Helper</span>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-1.5">
              <div className="flex items-center gap-1.5 border-r border-neutral-200/80 pr-3 mr-1">
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Form Type:</span>
                <button 
                  onClick={() => setIntegrationTab("native")}
                  className={`text-[10px] px-2 py-0.5 rounded-md font-bold transition-all ${
                    integrationTab === "native" 
                      ? "bg-[#29A195] text-white" 
                      : "bg-neutral-200 text-neutral-600 hover:bg-neutral-300"
                  }`}
                >
                  FREE Custom Form (Recommended)
                </button>
                <button 
                  onClick={() => setIntegrationTab("torq")}
                  className={`text-[10px] px-2 py-0.5 rounded-md font-bold transition-all ${
                    integrationTab === "torq" 
                      ? "bg-[#29A195] text-white" 
                      : "bg-neutral-200 text-neutral-600 hover:bg-neutral-300"
                  }`}
                >
                  TorqCRM Iframe
                </button>
              </div>

              {integrationTab === "native" && (
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Target Server:</span>
                  <button 
                    onClick={() => setTargetEnv("dev")}
                    title="Send leads to your Development / Sandbox dashboard instantly"
                    className={`text-[10px] px-2.5 py-0.5 rounded-md font-bold transition-all flex items-center gap-1 ${
                      targetEnv === "dev" 
                        ? "bg-amber-500 text-white" 
                        : "bg-neutral-200 text-neutral-600 hover:bg-neutral-300"
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${targetEnv === "dev" ? "bg-white animate-pulse" : "bg-neutral-400"}`}></span>
                    Sandbox (Dev Testing)
                  </button>
                  <button 
                    onClick={() => setTargetEnv("prod")}
                    title="Send leads to your Published / Production dashboard"
                    className={`text-[10px] px-2.5 py-0.5 rounded-md font-bold transition-all flex items-center gap-1 ${
                      targetEnv === "prod" 
                        ? "bg-[#6F109E] text-white" 
                        : "bg-neutral-200 text-neutral-600 hover:bg-neutral-300"
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${targetEnv === "prod" ? "bg-white animate-pulse" : "bg-neutral-400"}`}></span>
                    Live Production (Published)
                  </button>
                </div>
              )}
            </div>

            {integrationTab === "native" && (
              <div className="space-y-3 mt-3">
                <p className="text-[10.5px] text-neutral-500 max-w-xl leading-relaxed">
                  💡 <span className="font-bold text-[#29A195]">Why did you get a connection error?</span> Google AI Studio sandbox URLs (<span className="font-mono bg-neutral-100 px-1 rounded text-neutral-700 text-[9.5px]">ais-dev-...</span> or <span className="font-mono bg-neutral-100 px-1 rounded text-neutral-700 text-[9.5px]">ais-pre-...</span>) are secure, private preview environments. They require you to be logged into your developer Google account, so public visitors on your website <span className="underline">https://whiterabbitwraps.com/event/</span> will get a "Failed to fetch" connection block!
                </p>
                
                <div className="bg-white border border-neutral-200/80 rounded-xl p-3.5 max-w-xl shadow-sm space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-neutral-700 uppercase tracking-wider block">Custom Public API/Server URL (Required for Live Site)</span>
                    <span className="text-[9px] bg-[#29A195]/10 text-[#29A195] px-1.5 py-0.5 rounded-md font-mono font-bold">CORS: Enabled</span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={customPublicUrl}
                      onChange={(e) => setCustomPublicUrl(e.target.value)}
                      placeholder="e.g. https://your-cloudrun-service-url.run.app"
                      className="bg-neutral-50 border border-neutral-200 text-[11px] px-3 py-2 rounded-lg text-neutral-800 w-full focus:outline-none focus:ring-1 focus:ring-[#29A195] font-mono"
                    />
                    {customPublicUrl && (
                      <button
                        onClick={() => setCustomPublicUrl("")}
                        className="text-[10px] text-neutral-400 hover:text-red-500 font-bold px-1 transition-colors"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                  <p className="text-[9.5px] text-neutral-400 leading-normal">
                    👉 <strong>How to get this URL:</strong> Click the <strong>Deploy</strong> or <strong>Share</strong> button in the top-right settings menu of AI Studio to deploy your applet. This generates a completely public production URL. Paste that URL above, and copy your code again!
                  </p>
                  
                  {getPublicBaseUrl().includes(".run.app") && (getPublicBaseUrl().includes("-dev-") || getPublicBaseUrl().includes("-pre-")) ? (
                    <div className="bg-amber-50 border border-amber-200/60 rounded-lg p-2.5 mt-1">
                      <p className="text-[10px] text-amber-700 font-medium leading-relaxed">
                        ⚠️ <strong>Warning:</strong> You are currently generating code using a <strong>private sandbox URL</strong> (<span className="font-mono text-[9px]">{getPublicBaseUrl()}</span>). This HTML will work for you while logged in, but will fail for your website visitors. Please paste your public deployed URL above.
                      </p>
                    </div>
                  ) : (
                    <div className="bg-emerald-50 border border-emerald-200/60 rounded-lg p-2.5 mt-1">
                      <p className="text-[10px] text-emerald-800 font-bold leading-relaxed flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                        Active Custom Server URL: <span className="font-mono text-[9.5px]">{getPublicBaseUrl()}</span>
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex gap-2 w-full md:w-auto justify-end shrink-0 self-end md:self-center">
          <button
            onClick={copyElementorCode}
            className="bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition-colors flex items-center gap-2 cursor-pointer shadow-sm w-full md:w-auto justify-center"
          >
            {copied ? <Check className="h-4 w-4 text-[#29A195]" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied!" : `Copy Elementor HTML (${integrationTab === "native" ? "Free Form" : "CRM Iframe"})`}
          </button>
        </div>
      </div>

      {/* CORE DISPLAY STAGE (PREMIUM LAYOUT HERO + FORM) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: HERO INFORMATION & BRAND VALUE PROPOSITION */}
        <div className="lg:col-span-5 space-y-8 lg:sticky lg:top-24">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#29A195]/10 border border-[#29A195]/20 rounded-full text-[10px] font-black uppercase tracking-widest text-[#29A195] font-mono">
              ⚡ Premium Car Wrap & PPF Restyling
            </div>

            <h1 className="text-4xl md:text-5xl font-black text-neutral-900 tracking-tight leading-none font-display">
              TRANSFORM YOUR VEHICLE. <br />
              <span className="text-[#29A195]">ELEVATE YOUR STYLE.</span>
            </h1>

            <p className="text-sm md:text-base text-neutral-500 leading-relaxed font-sans max-w-lg">
              White Rabbit Wraps provides world-class vehicle customization. Fill out our official quote request form to receive a detailed estimate for your custom project.
            </p>
          </div>

          {/* Luxury Highlights Bento Grid / Stack */}
          <div className="space-y-5 bg-slate-50 border border-slate-100 p-6 rounded-2xl relative overflow-hidden">
            <div className="absolute -top-16 -right-16 w-32 h-32 bg-[#29A195]/5 rounded-full blur-2xl pointer-events-none"></div>

            <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-widest border-b border-neutral-200/60 pb-2">
              Why Choose White Rabbit Wraps?
            </h3>

            <div className="space-y-5">
              <div className="flex gap-4 items-start">
                <div className="p-2 bg-[#29A195]/10 text-[#29A195] rounded-xl shrink-0">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-neutral-900">Elite Material Selection</h4>
                  <p className="text-xs text-neutral-500 leading-normal mt-0.5">
                    We exclusively install certified Avery Dennison, 3M, Inozetek, Hexis, and TeckWrap films.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="p-2 bg-[#6F109E]/10 text-[#6F109E] rounded-xl shrink-0">
                  <Flame className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-neutral-900">Microscopic Precision Wrap</h4>
                  <p className="text-xs text-neutral-500 leading-normal mt-0.5">
                    Flawless tucked edges, disassembled-trim preparation, and zero blade-to-paint contact.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="p-2 bg-[#29A195]/10 text-[#29A195] rounded-xl shrink-0">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-neutral-900">Full Manufacturer Warranty</h4>
                  <p className="text-xs text-neutral-500 leading-normal mt-0.5">
                    Peace of mind guarantees covering adhesive failure, color fade, bubbling, and installation.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Social Proof */}
          <div className="flex items-center gap-6 px-2">
            <div>
              <div className="flex gap-0.5 text-[#29A195]">
                <Star className="h-4.5 w-4.5 fill-current" />
                <Star className="h-4.5 w-4.5 fill-current" />
                <Star className="h-4.5 w-4.5 fill-current" />
                <Star className="h-4.5 w-4.5 fill-current" />
                <Star className="h-4.5 w-4.5 fill-current" />
              </div>
              <p className="text-[11px] text-neutral-400 font-bold uppercase tracking-wider mt-1">
                5-STAR PREMIUM FINISH STUDIO
              </p>
            </div>
            <div className="h-8 w-px bg-neutral-200"></div>
            <div>
              <p className="text-xs text-neutral-700 font-semibold font-sans">
                Located in Placentia, CA
              </p>
              <p className="text-[10px] text-neutral-400 mt-0.5">
                Serving Orange County & Beyond
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: PREMIUM CRM OR NATIVE FORM */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden relative">
          
          {/* Header Bar */}
          <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#29A195] animate-pulse"></span>
              <span className="text-xs font-black uppercase tracking-wider text-slate-800 font-display">
                {integrationTab === "native" 
                  ? `Free Native Quote Form (${formStep === "success" ? "Done" : `Step ${formStep} of 3`})` 
                  : "Legacy TorqCRM Form"}
              </span>
            </div>
            {integrationTab === "native" && formStep !== "success" && (
              <span className="text-[10px] font-bold text-neutral-400">
                CAMPAIGN: {currentEvent.name}
              </span>
            )}
          </div>

          {/* NATIVE FREE MULTI-STEP FORM PREVIEW */}
          {integrationTab === "native" ? (
            <div className="p-6 md:p-8 bg-white min-h-[500px]">
              {formStep === 1 && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-base font-bold text-neutral-800 flex items-center gap-2">
                      <Smartphone className="h-5 w-5 text-[#29A195]" />
                      Step 1: Contact Details
                    </h3>
                    <p className="text-xs text-neutral-400">Please provide your contact information to deliver your quote breakdown.</p>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase text-neutral-500 mb-1.5 tracking-wider">First Name *</label>
                      <input
                        type="text"
                        value={formData.firstName}
                        onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                        placeholder="John"
                        className={`w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 text-sm text-neutral-800 focus:outline-none focus:ring-2 focus:ring-[#29A195]/20 focus:bg-white transition-all ${
                          errors.firstName ? "border-red-500" : "border-slate-200 focus:border-[#29A195]"
                        }`}
                      />
                      {errors.firstName && <span className="text-[10px] text-red-500 font-medium mt-1 block">{errors.firstName}</span>}
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-neutral-500 mb-1.5 tracking-wider">Last Name *</label>
                      <input
                        type="text"
                        value={formData.lastName}
                        onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                        placeholder="Doe"
                        className={`w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 text-sm text-neutral-800 focus:outline-none focus:ring-2 focus:ring-[#29A195]/20 focus:bg-white transition-all ${
                          errors.lastName ? "border-red-500" : "border-slate-200 focus:border-[#29A195]"
                        }`}
                      />
                      {errors.lastName && <span className="text-[10px] text-red-500 font-medium mt-1 block">{errors.lastName}</span>}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-neutral-500 mb-1.5 tracking-wider">Email Address *</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      placeholder="john@example.com"
                      className={`w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 text-sm text-neutral-800 focus:outline-none focus:ring-2 focus:ring-[#29A195]/20 focus:bg-white transition-all ${
                        errors.email ? "border-red-500" : "border-slate-200 focus:border-[#29A195]"
                      }`}
                    />
                    {errors.email && <span className="text-[10px] text-red-500 font-medium mt-1 block">{errors.email}</span>}
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-neutral-500 mb-1.5 tracking-wider">Phone Number *</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      placeholder="(555) 000-0000"
                      className={`w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 text-sm text-neutral-800 focus:outline-none focus:ring-2 focus:ring-[#29A195]/20 focus:bg-white transition-all ${
                        errors.phone ? "border-red-500" : "border-slate-200 focus:border-[#29A195]"
                      }`}
                    />
                    {errors.phone && <span className="text-[10px] text-red-500 font-medium mt-1 block">{errors.phone}</span>}
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="bg-[#29A195] hover:bg-[#29A195]/90 text-white font-bold text-xs px-5 py-3 rounded-xl transition-all cursor-pointer flex items-center gap-2 shadow-md shadow-[#29A195]/10"
                    >
                      Continue
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {formStep === 2 && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-base font-bold text-neutral-800 flex items-center gap-2">
                      <Car className="h-5 w-5 text-[#29A195]" />
                      Step 2: Vehicle Details
                    </h3>
                    <p className="text-xs text-neutral-400">Tell us what vehicle we are wrapping to ensure exact dimensions.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase text-neutral-500 mb-1.5 tracking-wider">Year *</label>
                      <input
                        type="text"
                        value={formData.vehicleYear}
                        onChange={(e) => setFormData({...formData, vehicleYear: e.target.value})}
                        placeholder="e.g. 2024"
                        className={`w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 text-sm text-neutral-800 focus:outline-none focus:ring-2 focus:ring-[#29A195]/20 focus:bg-white transition-all ${
                          errors.vehicleYear ? "border-red-500" : "border-slate-200 focus:border-[#29A195]"
                        }`}
                      />
                      {errors.vehicleYear && <span className="text-[10px] text-red-500 font-medium mt-1 block">{errors.vehicleYear}</span>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase text-neutral-500 mb-1.5 tracking-wider">Make *</label>
                      <input
                        type="text"
                        value={formData.vehicleMake}
                        onChange={(e) => setFormData({...formData, vehicleMake: e.target.value})}
                        placeholder="e.g. Porsche"
                        className={`w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 text-sm text-neutral-800 focus:outline-none focus:ring-2 focus:ring-[#29A195]/20 focus:bg-white transition-all ${
                          errors.vehicleMake ? "border-red-500" : "border-slate-200 focus:border-[#29A195]"
                        }`}
                      />
                      {errors.vehicleMake && <span className="text-[10px] text-red-500 font-medium mt-1 block">{errors.vehicleMake}</span>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase text-neutral-500 mb-1.5 tracking-wider">Model *</label>
                      <input
                        type="text"
                        value={formData.vehicleModel}
                        onChange={(e) => setFormData({...formData, vehicleModel: e.target.value})}
                        placeholder="e.g. 911 GT3 RS"
                        className={`w-full bg-slate-50 border rounded-xl px-3.5 py-2.5 text-sm text-neutral-800 focus:outline-none focus:ring-2 focus:ring-[#29A195]/20 focus:bg-white transition-all ${
                          errors.vehicleModel ? "border-red-500" : "border-slate-200 focus:border-[#29A195]"
                        }`}
                      />
                      {errors.vehicleModel && <span className="text-[10px] text-red-500 font-medium mt-1 block">{errors.vehicleModel}</span>}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                    <button
                      type="button"
                      onClick={handlePrevStep}
                      className="text-xs font-bold text-neutral-400 hover:text-neutral-700 transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="bg-[#29A195] hover:bg-[#29A195]/90 text-white font-bold text-xs px-5 py-3 rounded-xl transition-all cursor-pointer flex items-center gap-2 shadow-md shadow-[#29A195]/10"
                    >
                      Continue
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {formStep === 3 && (
                <form onSubmit={handleNativeSubmit} className="space-y-6">
                  <div>
                    <h3 className="text-base font-bold text-neutral-800 flex items-center gap-2">
                      <HelpCircle className="h-5 w-5 text-[#29A195]" />
                      Step 3: Options & Submission
                    </h3>
                    <p className="text-xs text-neutral-400">Lock in your service choice and submit for instant logging.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase text-neutral-500 mb-1.5 tracking-wider">Service Needed</label>
                      <select
                        value={formData.serviceType}
                        onChange={(e) => setFormData({...formData, serviceType: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-neutral-800 focus:outline-none focus:border-[#29A195] focus:bg-white transition-all"
                      >
                        <option>Color Change Wrap</option>
                        <option>PPF (Paint Protection Film)</option>
                        <option>Ceramic Coating</option>
                        <option>Window Tinting</option>
                        <option>Chrome Delete / Accent Trim</option>
                        <option>Commercial Wrap / Fleet</option>
                        <option>Other Service</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase text-neutral-500 mb-1.5 tracking-wider">Estimated Budget</label>
                      <select
                        value={formData.estimatedBudget}
                        onChange={(e) => setFormData({...formData, estimatedBudget: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-neutral-800 focus:outline-none focus:border-[#29A195] focus:bg-white transition-all"
                      >
                        <option>Under $1k</option>
                        <option>$1k - $3k</option>
                        <option>$3k - $5k</option>
                        <option>$5k+</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-neutral-500 mb-1.5 tracking-wider">Additional Details (Optional)</label>
                    <textarea
                      value={formData.additionalDetails}
                      onChange={(e) => setFormData({...formData, additionalDetails: e.target.value})}
                      placeholder="Tell us about color preference, gloss vs. satin finish, carbon accents, etc..."
                      rows={3}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-neutral-800 focus:outline-none focus:border-[#29A195] focus:bg-white transition-all resize-none"
                    />
                  </div>

                  {submitError && (
                    <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-3 text-xs font-medium">
                      {submitError}
                    </div>
                  )}

                  <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                    <button
                      type="button"
                      onClick={handlePrevStep}
                      className="text-xs font-bold text-neutral-400 hover:text-neutral-700 transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="bg-gradient-to-r from-[#29A195] to-[#6F109E] text-white font-extrabold text-xs px-6 py-3.5 rounded-xl transition-all cursor-pointer flex items-center gap-2 shadow-lg hover:shadow-xl hover:scale-[1.01] active:scale-[0.99] disabled:opacity-70"
                    >
                      {submitting ? "Submitting..." : "Submit Quote Request ⚡"}
                    </button>
                  </div>
                </form>
              )}

              {formStep === "success" && (
                <div className="text-center py-10 space-y-6">
                  <div className="w-16 h-16 bg-[#29A195]/10 text-[#29A195] rounded-full flex items-center justify-center mx-auto shadow-inner">
                    <CheckCircle className="h-10 w-10" />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-xl font-black text-neutral-900 uppercase tracking-tight">Estimate Request Logged!</h2>
                    <p className="text-xs text-neutral-400 max-w-sm mx-auto leading-relaxed">
                      Thank you! Your information has been registered under the active tracking slug <span className="font-mono text-[#29A195] font-bold">"{currentEvent.slug}"</span>.
                    </p>
                  </div>
                  <div className="pt-4">
                    <button
                      onClick={resetForm}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-5 py-2.5 rounded-xl transition-colors cursor-pointer"
                    >
                      Submit Another Quote
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* LEGACY CRM IFRAME PREVIEW */
            <div className="p-1 sm:p-2 bg-white min-h-[700px] flex items-center justify-center relative">
              <iframe
                src={torqIframeUrl}
                style={{ width: "100%", height: "820px", border: "none", borderRadius: "8px" }}
                id="inline-h6zxc88sHvjZVlEhRUFZ"
                title="Website Request Quote - Form"
                className="w-full bg-transparent"
              ></iframe>
            </div>
          )}
        </div>

      </div>

      {/* QUICK STEP INSTRUCTIONS FOR DEPLOYMENT IN ELEMENTOR */}
      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 space-y-6">
        <div>
          <h3 className="text-sm font-bold text-neutral-800 uppercase tracking-wider flex items-center gap-2 mb-2">
            <Info className="h-4 w-4 text-[#29A195]" />
            How to apply this designed page in Elementor & WordPress:
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-neutral-500 leading-relaxed font-sans mt-3">
            <div className="space-y-1.5">
              <span className="font-bold text-neutral-800 text-sm block">1. Select Form Type</span>
              <p>Choose either the <strong>FREE Custom Form</strong> (which submits leads directly back to this application) or the <strong>TorqCRM Iframe</strong> at the top helper bar.</p>
            </div>
            <div className="space-y-1.5">
              <span className="font-bold text-neutral-800 text-sm block">2. Copy & Paste</span>
              <p>Click the <strong>"Copy Elementor HTML"</strong> button to copy the dynamic widget code, then go to your WordPress page and paste it into a standard <strong>HTML Widget</strong>.</p>
            </div>
            <div className="space-y-1.5">
              <span className="font-bold text-neutral-800 text-sm block">3. Watch Leads Sync!</span>
              <p>That is it! Forms submitted on your WordPress site will instantly post straight back to this web portal, showing up in real-time inside your **Organizer Console**!</p>
            </div>
          </div>
        </div>

        {/* DETAILS FOR THE NATIVE OPTION */}
        {integrationTab === "native" && (
          <div className="border-t border-slate-200/80 pt-5 space-y-3">
            <h4 className="text-xs font-black text-[#29A195] uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles className="h-4 w-4" />
              Benefit of the Free Custom Form Widget
            </h4>
            <p className="text-xs text-neutral-500 leading-relaxed max-w-3xl">
              By using our custom multi-step form instead of the TorqCRM iframe, you avoid paying monthly CRM subscriptions, bypass iframe performance lags, control the CSS styling directly, and enjoy a form designed precisely around car wrap conversions (with clean step-by-step progress blocks!). Submissions post directly via a background AJAX fetch back to your hosted admin portal!
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
