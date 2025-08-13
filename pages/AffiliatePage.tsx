import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card.tsx';
import StatCard from '../components/ui/StatCard.tsx';
import { Button } from '../components/ui/Button.tsx';
import { Input } from '../components/ui/Input.tsx';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../components/ui/Accordion.tsx';
import type { AffiliateReferral, AffiliateStats } from '../types.ts';


const CopyButton: React.FC<{ onCopy: () => void; isCopied: boolean }> = ({ onCopy, isCopied }) => {
  return (
    <Button onClick={onCopy} variant="secondary" className="w-24">
      {isCopied ? 'Copied!' : 'Copy Link'}
    </Button>
  );
};

const StatusBadge: React.FC<{ status: AffiliateReferral['status'] }> = ({ status }) => {
    const statusClasses = {
        Active: 'bg-green-500/20 text-green-400 border border-green-500/30',
        Trial: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
        Canceled: 'bg-red-500/20 text-red-400 border border-red-500/30',
    };
    return <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${statusClasses[status]}`}>{status}</span>
}

const marketingAssets = [
    {
        platform: 'X (Twitter)',
        copy: "Just discovered LLMify and it's a game-changer for anyone serious about showing up in AI search. It's the new SEO, but for platforms like ChatGPT and Gemini. Highly recommend checking it out if you want to stay ahead of the curve. #LLMEO #AI #Marketing"
    },
    {
        platform: 'LinkedIn',
        copy: `In the age of AI, traditional SEO is no longer enough. I've been using LLMify to optimize my brand's visibility within Large Language Models, and the insights are incredible. It provides a clear score and an actionable playbook to ensure your business is discoverable, understood, and recommended by AI. If you're a business owner, marketer, or agency, this is a tool you need to look at. #LLMify #LLMEO #AIEngineOptimization #DigitalMarketing #FutureOfSearch`
    },
    {
        platform: 'Email/Newsletter',
        copy: `Hey team,\n\nI wanted to share a tool that's fundamentally changing how we should think about online visibility: LLMify.\n\nAs more people use AI tools like ChatGPT for research and discovery, being optimized for those platforms (what they call LLMEO - LLM Engine Optimization) is becoming critical. LLMify is the first platform I've seen that tackles this head-on, giving you a clear score and a roadmap to improve how AI perceives your brand.\n\nIt's worth exploring to ensure we're not left behind in this major shift. Let me know your thoughts.`
    }
]

interface AffiliatePageProps {
    affiliateData: {
        stats: AffiliateStats;
        referrals: AffiliateReferral[];
    };
}

const AffiliatePage: React.FC<AffiliatePageProps> = ({ affiliateData }) => {
    const [isCopied, setIsCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(affiliateData.stats.referralLink);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    const statIcons = {
        referrals: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
        earnings: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>,
        payout: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>,
        conversion: <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>,
    };

    return (
        <div className="space-y-6 animate-fadeInUp">
            <div>
                <h1 className="text-3xl font-bold">Affiliate Program</h1>
                <p className="text-muted-foreground mt-1">Earn rewards by sharing LLMify with your audience.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Referrals" value={String(affiliateData.stats.totalReferrals)} icon={statIcons.referrals} />
                <StatCard title="Total Earnings" value={`$${affiliateData.stats.totalEarnings.toLocaleString()}`} icon={statIcons.earnings} />
                <StatCard title="Next Payout" value={`$${affiliateData.stats.nextPayout.toLocaleString()}`} icon={statIcons.payout} />
                <StatCard title="Conversion Rate" value={`${affiliateData.stats.conversionRate}%`} icon={statIcons.conversion} description="Trial to Paid" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Your Referral Link</CardTitle>
                        <CardDescription>Share this link to start earning a 40% recurring commission.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center space-x-2">
                            <Input value={affiliateData.stats.referralLink} readOnly className="font-mono text-sm" />
                            <CopyButton onCopy={handleCopy} isCopied={isCopied} />
                        </div>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>Marketing Assets</CardTitle>
                        <CardDescription>Ready-to-use copy for sharing.</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <Accordion type="single" collapsible className="w-full border-none">
                            {marketingAssets.map((asset, index) => (
                                <AccordionItem value={`item-${index}`} key={index} className="border-b-0">
                                    <AccordionTrigger>{asset.platform}</AccordionTrigger>
                                    <AccordionContent>
                                        <p className="text-sm text-muted-foreground whitespace-pre-wrap mb-2">{asset.copy}</p>
                                        <Button size="sm" variant="ghost" onClick={() => navigator.clipboard.writeText(asset.copy)}>Copy Text</Button>
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Referred Clients</CardTitle>
                    <CardDescription>A list of clients who signed up using your link.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flow-root">
                        <div className="-mx-6 -my-6 overflow-x-auto">
                            <div className="inline-block min-w-full align-middle">
                                <table className="min-w-full divide-y divide-border">
                                    <thead>
                                        <tr>
                                            <th scope="col" className="py-3.5 pl-6 pr-3 text-left text-sm font-semibold text-foreground">Company</th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-foreground">Plan</th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-foreground">Sign-up Date</th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-foreground">Status</th>
                                            <th scope="col" className="relative py-3.5 pl-3 pr-6 text-right text-sm font-semibold text-foreground">Monthly Commission</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {affiliateData.referrals.map((referral) => (
                                            <tr key={referral.companyName} className="hover:bg-accent/50 transition-colors">
                                                <td className="whitespace-nowrap py-4 pl-6 pr-3 text-sm font-medium text-foreground">{referral.companyName}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-muted-foreground">{referral.plan}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-muted-foreground">{referral.signupDate}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-muted-foreground"><StatusBadge status={referral.status} /></td>
                                                <td className="whitespace-nowrap py-4 pl-3 pr-6 text-right text-sm font-mono text-foreground">${referral.monthlyCommission.toFixed(2)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default AffiliatePage;