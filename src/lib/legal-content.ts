import { PUBLIC_POLICY_PAGES, SITE_CONTACT } from "./site-config";

const emailLink = `<a href="mailto:${SITE_CONTACT.email}">${SITE_CONTACT.email}</a>`;

export const LEGAL_PAGE_CONTENT: Record<
  (typeof PUBLIC_POLICY_PAGES)[number]["slug"],
  string
> = {
  about: `<h2>Independent digital journalism for readers in India</h2>
<p>VWEB NEWS is a digital news portal covering public affairs and events in India and around the world. Our coverage includes national news, politics, business, sports, technology, entertainment and regional stories.</p>
<h3>Our purpose</h3>
<p>We aim to give readers useful, clearly presented reporting and context. We seek to distinguish reported facts, analysis, opinion and material supplied by outside sources so readers can understand what they are reading.</p>
<h3>How we work</h3>
<p>Our newsroom checks information against available primary documents, on-record sources and reliable independent reporting. We provide attribution where appropriate, update developing stories when material facts change, and welcome corrections from readers.</p>
<h3>Independence and transparency</h3>
<p>Advertising and other commercial material should be clearly distinguishable from editorial coverage. A commercial relationship does not guarantee coverage or determine our editorial conclusions. Where content is sponsored or promotional, we aim to label it accordingly.</p>
<h3>Contact the newsroom</h3>
<p>For news tips, feedback, corrections, or questions about VWEB NEWS, email ${emailLink}.</p>`,
  contact: `<h2>Contact the VWEB NEWS newsroom</h2>
<p>Readers, sources and organisations can contact us about news tips, feedback, corrections, permissions, advertising and partnerships.</p>
<h3>Editorial enquiries and corrections</h3>
<p>Email: ${emailLink}</p>
<p>Please include the article link, the specific passage in question and any supporting information when requesting a correction. We review messages as promptly as possible; urgent public-safety information should also be shared with the relevant authorities.</p>
<h3>Advertising and partnerships</h3>
<p>Send commercial and partnership enquiries to ${emailLink}. Advertising enquiries are considered separately from editorial decisions.</p>
<h3>Postal address and telephone</h3>
<p>VWEB NEWS has not published a postal address or telephone number. Please use the newsroom email above for all correspondence.</p>`,
  "privacy-policy": `<h2>Privacy Policy</h2>
<p>This policy explains how VWEB NEWS handles information when you visit and interact with this website. We aim to collect only information needed to operate the service, respond to readers and maintain site security.</p>
<h3>Information you provide</h3>
<p>If you send us an email, submit a comment or subscribe to news alerts, we receive the information you choose to provide, such as your email address, name and message. Please do not send sensitive personal, financial or identity information through public comments or ordinary email.</p>
<h3>Technical and usage information</h3>
<p>Our hosting, security and analytics providers may process technical information such as IP address, browser and device details, pages requested, timestamps and diagnostic logs. This information may be used to deliver pages, prevent abuse, troubleshoot errors and understand site usage. The precise information available depends on the services enabled on this website.</p>
<h3>Cookies, local storage and advertising</h3>
<p>The site or its service providers may use cookies or browser storage for essential functions, preferences, measurement or advertising. If third-party advertising is enabled, advertising providers such as Google may use cookies or similar technologies to serve or measure ads, subject to their own policies and your settings. You can manage cookies through your browser; blocking them may affect some features. Google advertising preferences are available at <a href="https://adssettings.google.com/" rel="noopener noreferrer">Google Ads Settings</a>.</p>
<h3>How information is used and shared</h3>
<p>Information may be used to respond to enquiries, deliver subscriptions, moderate comments, protect the service and comply with legal obligations. We do not sell personal information. Information may be processed by service providers acting for these purposes, or disclosed when required by law or necessary to protect rights and safety.</p>
<h3>Retention and your choices</h3>
<p>We retain information for as long as needed for the purpose for which it was provided, legitimate operational needs or legal requirements. You may contact us to ask about or request correction or deletion of information you supplied, subject to applicable law and reasonable verification.</p>
<h3>India-specific privacy requests</h3>
<p>For visitors in India, personal data is handled in accordance with applicable Indian law, including the Digital Personal Data Protection Act, 2023 and rules as brought into force, where applicable. You may contact us at the address below with a privacy request or grievance; we will review and respond in accordance with applicable requirements.</p>
<h3>Children and policy updates</h3>
<p>This site is intended for a general audience and is not designed to collect personal information from children. We may update this policy when our practices or legal requirements change; the version published on this page applies from its stated review date.</p>
<h3>Contact</h3>
<p>For privacy questions or requests, contact ${emailLink}.</p>`,
  disclaimer: `<h2>General information</h2>
<p>VWEB NEWS publishes news and information for general reading. We take reasonable care in preparing our reporting, but developing events, source information and third-party material can change or contain errors. Publication is not a guarantee that every item is complete, current or suitable for a particular purpose.</p>
<h3>No professional advice</h3>
<p>Nothing on this site is individual legal, medical, financial or investment advice. Readers should consult an appropriately qualified professional before acting on information relevant to their circumstances. Market and business coverage is informational and is not a recommendation to buy or sell any financial instrument.</p>
<h3>External links and third-party material</h3>
<p>Links and embedded content may lead to services operated by others. VWEB NEWS does not control those services and is not responsible for their content, availability or privacy practices. A link does not imply endorsement.</p>
<h3>Opinions, comments and corrections</h3>
<p>Opinions belong to their stated authors or speakers. Reader comments are the responsibility of their contributors and may be moderated. If you believe an article is materially inaccurate, please contact ${emailLink} with details so our editorial team can review it.</p>`,
  "editorial-policy": `<h2>Our editorial standards</h2>
<p>VWEB NEWS seeks to publish accurate, fair and useful journalism in the public interest. Editorial decisions are made by the newsroom, independently from advertising and commercial activity.</p>
<h3>Verification and sourcing</h3>
<p>We assess the reliability and relevance of sources, seek primary records or direct confirmation where practicable, and corroborate significant claims when possible. Anonymous sources are used cautiously and only when the information is important and cannot reasonably be obtained on the record. We explain relevant uncertainty and attribution to readers.</p>
<h3>Fairness and independence</h3>
<p>We strive to represent material facts accurately and give people or organisations a reasonable opportunity to respond to significant allegations before publication when circumstances allow. We disclose relevant conflicts and distinguish news reporting from analysis, opinion, advertising and sponsored material.</p>
<h3>Corrections and updates</h3>
<p>When we identify a factual error, we review it and correct the story as appropriate. Significant corrections should be made transparently, with an explanatory note where useful. Developing stories may be updated as verified information becomes available.</p>
<h3>Images and reader contributions</h3>
<p>Images, video and reader-supplied material are reviewed for relevance, context and attribution. We do not knowingly present materially misleading edits as documentary evidence. Submitted material may be independently verified before publication.</p>
<h3>Contact the editor</h3>
<p>Send corrections, concerns or questions about our standards to ${emailLink}. Include the relevant article URL and supporting details.</p>`,
};
