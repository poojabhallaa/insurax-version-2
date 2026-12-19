/** Company facts used across the site. Edit here and every page updates. */
export const site = {
  name: "Insurax",
  url: "https://www.insurax.co.in",
  description:
    "From comprehensive coverage to seamless claims assistance, we provide personalized insurance and consultancy services tailored to your needs.",
  email: "policy@insurax.com",
  phones: ["+91 9811940956", "+91 9811005648"],
  address: ["G6/132, Ground Floor", "Sector 16, Rohini", "New Delhi - 110085"],
  /** Add your IRDAI broker registration number here; the footer shows it once filled. */
  irdaiRegistration: "",
};

export const tel = (phone: string) => `tel:${phone.replace(/\s/g, "")}`;
export const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address.join(", "))}`;

export const stats = [
  { value: "15+", label: "Years experience" },
  { value: "10K+", label: "Happy clients" },
  { value: "98%", label: "Claims approved" },
  { value: "24/7", label: "Support available" },
];

export const services = [
  {
    id: "insurance",
    title: "Insurance Solutions",
    text: "Comprehensive insurance coverage tailored to protect your assets, health, and future. We offer life, health, property, and business insurance options.",
  },
  {
    id: "consultancy",
    title: "Consultancy Services",
    text: "Expert guidance to help you navigate complex insurance decisions. Our consultants analyze your needs and recommend optimal coverage strategies.",
  },
  {
    id: "claims",
    title: "Claims Assistance",
    text: "Seamless support throughout your claims process. We advocate on your behalf to ensure fair and timely settlements.",
  },
];

export const solutions = [
  { id: "life", title: "Life Insurance", text: "Protect the people who depend on you. We help you choose life cover that fits your family and your stage of life." },
  { id: "health", title: "Health Insurance", text: "Find health cover that suits you and your family, with help on documentation whenever you need to make a claim." },
  { id: "property", title: "Property & Home Insurance", text: "Cover for your home, your property and the things inside it, matched to what you own." },
  { id: "auto", title: "Auto Insurance", text: "Cover for your vehicle. Share your RC and current policy with us, and we will come back with a personalized quote." },
  { id: "business", title: "Business Insurance", text: "Risk assessment, employee benefits planning and liability coverage analysis for businesses of all sizes." },
];

export const faqs = [
  { q: "What types of insurance do you offer?", a: "We offer a comprehensive range of insurance products including life insurance, health insurance, property and home insurance, auto insurance, and business insurance. Our team can help you find the right combination of coverage to protect all aspects of your life and assets." },
  { q: "How do I file a claim?", a: "Filing a claim with Insurax is simple. Call our 24/7 claims line, send us a request through this website, or reach out to your dedicated agent. Our claims assistance team will guide you through the process, help with documentation, and advocate for a fair settlement." },
  { q: "What makes Insurax different from other insurance providers?", a: "Insurax combines 15+ years of industry expertise with personalized service. We don't just sell policies, we build relationships. Our team provides ongoing consultancy, proactive policy reviews, and dedicated claims support. Plus, our 98% claims approval rate speaks to our commitment to our clients." },
  { q: "How often should I review my insurance coverage?", a: "We recommend reviewing your coverage annually or whenever you experience major life changes such as marriage, home purchase, new business venture, or family additions. Our consultants offer complimentary policy reviews to ensure your coverage evolves with your needs." },
  { q: "Do you offer consultancy for businesses?", a: "Absolutely! Our business consultancy services include risk assessment, employee benefits planning, liability coverage analysis, and comprehensive business insurance solutions. We work with businesses of all sizes to create tailored protection strategies." },
  { q: "How quickly are claims processed?", a: "Our goal is to process claims as quickly as possible while ensuring accuracy. Simple claims are often processed within 5-7 business days. More complex claims may take longer, but our team keeps you informed throughout the process and works diligently to expedite fair settlements." },
];
