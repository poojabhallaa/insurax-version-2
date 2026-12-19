import type { Metadata } from "next";
import { Legal } from "@/components/legal";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function Privacy() {
  return (
    <Legal
      title="Privacy Policy"
      sections={[
        { h: "What we collect", p: "When you request a quote we collect your mobile number, whether you want to add a claim, and any documents you choose to upload, such as your vehicle RC or current insurance policy." },
        { h: "How we use it", p: "We use this information to contact you, prepare your quote, and help you with your policy or claim." },
        { h: "Who sees it", p: "Our team uses your information to respond to you. Where it is needed to prepare a quote, place a policy or support a claim, we share the relevant details with the insurer concerned." },
        { h: "Your choices", p: `To ask for a copy of your information, correct it, or request its deletion, email ${site.email} or call ${site.phones[0]}.` },
      ]}
    />
  );
}
