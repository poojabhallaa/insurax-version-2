import type { Metadata } from "next";
import { Legal } from "@/components/legal";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Terms of Service" };

export default function Terms() {
  return (
    <Legal
      title="Terms of Service"
      sections={[
        { h: "About this website", p: "This website provides general information about the insurance broking, consultancy and claims assistance services offered by Insurax." },
        { h: "Quotes and cover", p: "A quote request is not an application for insurance and does not provide cover. Cover begins only when the insurer accepts the proposal and issues a policy. Please read the policy wording carefully before you buy." },
        { h: "Claims", p: "We guide you through the claims process and advocate on your behalf. The decision to accept and settle a claim rests with the insurer, under the terms of your policy." },
        { h: "Information you provide", p: "Please make sure the details and documents you send us are accurate and that you are entitled to share them." },
        { h: "Contact", p: `Questions about these terms can be sent to ${site.email}.` },
      ]}
    />
  );
}
