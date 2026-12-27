import AssistantWidget from "@/components/assistant/AssistantWidget";
export const metadata = { title: "Bechedaw Assistant" };
export default function AssistantPage() {
  return (<div className="mx-auto max-w-2xl px-4 py-10"><div className="mb-6 text-center"><h1 className="text-3xl font-extrabold">Bechedaw Assistant</h1><p className="mt-2 text-muted-foreground">Ask for products by budget and location, or get help with buying, selling, payments and subscriptions. Recommendations always come from real approved listings.</p></div><AssistantWidget embedded /></div>);
}
