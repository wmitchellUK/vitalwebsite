import Script from "next/script";

// Legal policies (privacy, terms) are hosted by Termageddon and load at runtime, as on the old site.
// The script fills #policy; the link is the fallback when it does not load.
export function TermageddonPolicy({ policyKey, extra = "" }: { policyKey: string; extra?: string }) {
  const url = `https://app.termageddon.com/api/policy/${policyKey}${extra ? `?${extra}` : ""}`;
  return (
    <>
      <div id="policy" data-policy-key={policyKey} data-extra={extra}>
        Please wait while the policy is loaded. If it does not load, please{" "}
        <a href={url} rel="noopener">read the policy here</a>.
      </div>
      <Script src="https://app.termageddon.com/js/termageddon.js" strategy="lazyOnload" />
    </>
  );
}
