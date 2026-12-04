import type { Metadata } from "next";
import { notFound } from "next/navigation";

import DataIntakeForm from "@/components/data-intake/DataIntakeForm";
import { isValidIntakeToken } from "@/utils/dataIntakeAccess";

// Private page reached only by a shared link: keep it out of search results,
// and keep the secret URL out of Referer headers sent to other sites.
export const metadata: Metadata = {
  title: "Data Inventory",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
  referrer: "no-referrer",
};

export default async function DataIntakePage(
  props: PageProps<"/data-intake/[token]">,
) {
  const { token } = await props.params;

  if (!isValidIntakeToken(token)) {
    notFound();
  }

  return (
    <>
      <section className="bg-[#0c1425] pt-28 pb-16 sm:pt-36 sm:pb-20">
        <div className="mx-auto max-w-4xl px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
            Private and confidential
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Data Inventory Form
          </h1>
          <p className="mt-6 text-base leading-7 text-white/60">
            A short inventory that takes about twenty minutes and needs no exports, no IT project and no exact
            figures. Estimates are fine, and a rough number beats a blank. If you do not know, write “not sure” and we
            will work it out together.
          </p>
        </div>
      </section>

      <section className="bg-[#f9fafb] py-16 sm:py-24">
        <div className="mx-auto max-w-4xl px-6 lg:px-8">
          <DataIntakeForm token={token} />
          <p className="mt-6 text-xs leading-5 text-[#6b7280]">
            AiPi treats everything in this form as confidential, uses it only to assess fit, and shares it only with
            prospective buyers and partners bound by confidentiality. Nothing here is an offer or a binding commitment,
            and no obligation arises until a definitive written agreement is signed by both parties.
          </p>
        </div>
      </section>
    </>
  );
}
