import { useState, useMemo } from "react";
import { useGetRefreshFlowsQuery } from "@/controllers/API/queries/flows";
import ForwardedIconComponent from "@/components/common/genericIconComponent";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import CustomLoader from "@/customization/components/custom-loader";
import { useCustomNavigate } from "@/customization/hooks/use-custom-navigate";
import type { FlowType } from "@/types/flow";

// Default template metadata for visual backup
const DEFAULT_TEMPLATES = [
  {
    name: "Technical Documentation Agent",
    description: "Automatically fetches SAP RICEFW objects and generates detailed technical specifications, class models, and DB schemas.",
    icon: "FileText",
    createdBy: "SAP Developer Team",
    tags: ["Documentation", "RICEFW"],
  },
  {
    name: "Functional Documentation Agent",
    description: "Analyzes business blueprints and functional requirements to generate comprehensive functional specifications.",
    icon: "BookOpen",
    createdBy: "SAP Business Team",
    tags: ["Requirements", "Blueprint"],
  },
  {
    name: "ABAP Code Explainer",
    description: "Reviews custom ABAP objects, explains complex logic block-by-block, and highlights potential security vulnerabilities.",
    icon: "Code",
    createdBy: "SAP Security Team",
    tags: ["ABAP", "Security"],
  },
  {
    name: "RICEFW Analyzer",
    description: "Runs custom reports to audit current RICEFW registry objects, custom Z-tables, and structural logic.",
    icon: "Search",
    createdBy: "ETOS System Team",
    tags: ["RICEFW", "Audit"],
  },
  {
    name: "Object Dependency Analyzer",
    description: "Traces call stacks and triggers to map complex relationships between ABAP tables, functions, and workflows.",
    icon: "GitBranch",
    createdBy: "SAP Architect Team",
    tags: ["Architecture", "Dependencies"],
  },
];

export default function ClientDashboardPage(): JSX.Element {
  const navigate = useCustomNavigate();
  const [searchTerm, setSearchTerm] = useState("");

  const { data: flows, isLoading } = useGetRefreshFlowsQuery(
    { get_all: true },
    { refetchOnWindowFocus: false }
  );

  const publishedAgents = useMemo(() => {
    if (!flows) return [];
    const flowList = Array.isArray(flows)
      ? flows
      : (flows as any).items || [];
    
    // Clients only see non-component, published flows
    return flowList.filter(
      (flow: FlowType) => 
        !flow.is_component && 
        (flow as any).publishing_status === "published"
    );
  }, [flows]);

  const filteredAgents = useMemo(() => {
    return publishedAgents.filter(
      (agent) =>
        agent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (agent.description || "").toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [publishedAgents, searchTerm]);

  const handleRunAgent = (flowId: string) => {
    navigate(`/playground/${flowId}/`);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Recently";
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-background/50 backdrop-blur-sm">
        <div className="flex flex-col items-center gap-4">
          <CustomLoader remSize={30} />
          <p className="text-sm font-medium text-muted-foreground animate-pulse">
            Loading SAP Agents...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-gradient-to-b from-background via-background to-accent/5 p-8 select-none">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-10 flex flex-col justify-between gap-6 border-b pb-6 md:flex-row md:items-center">
          <div>
            <h1 className="bg-gradient-to-r from-primary to-violet-500 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent">
              ETOS SAP Agent Hub
            </h1>
            <p className="mt-2 text-muted-foreground">
              Select and run premium preconfigured SAP agents directly in the chat playground.
            </p>
          </div>
          <div className="relative w-full max-w-md">
            <span className="absolute inset-y-0 left-3 flex items-center text-muted-foreground">
              <ForwardedIconComponent name="Search" className="h-4 w-4" />
            </span>
            <Input
              type="search"
              placeholder="Search published agents..."
              className="pl-9 pr-4"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Dashboard Grid */}
        {filteredAgents.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredAgents.map((agent) => (
              <div
                key={agent.id}
                className="group relative flex flex-col justify-between rounded-xl border bg-card/60 backdrop-blur-md p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:bg-card hover:shadow-md dark:bg-card/30"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <ForwardedIconComponent
                        name={agent.icon || "Bot"}
                        className="h-6 w-6"
                      />
                    </div>
                    <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      Active
                    </span>
                  </div>
                  <h3 className="text-xl font-bold tracking-tight group-hover:text-primary transition-colors">
                    {agent.name}
                  </h3>
                  <p className="mt-2.5 line-clamp-3 text-sm text-muted-foreground leading-relaxed">
                    {agent.description || "No description provided."}
                  </p>
                </div>

                <div className="mt-6 border-t pt-4">
                  <div className="mb-4 flex items-center justify-between text-xs text-muted-foreground">
                    <span>Created by: SAP ETOS Team</span>
                    <span>Updated: {formatDate(agent.updated_at)}</span>
                  </div>
                  <Button
                    onClick={() => handleRunAgent(agent.id)}
                    className="w-full font-bold tracking-wide transition-all group-hover:shadow-sm"
                  >
                    <ForwardedIconComponent name="Play" className="mr-2 h-4 w-4 fill-current" />
                    RUN AGENT
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : publishedAgents.length > 0 ? (
          /* Search returned no results */
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="rounded-full bg-accent/20 p-4 text-muted-foreground">
              <ForwardedIconComponent name="FileSearch" className="h-10 w-10" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">No Matching Agents</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              We couldn't find any agent named "{searchTerm}". Try refining your search.
            </p>
          </div>
        ) : (
          /* Fresh installation or no published flows: Display templates */
          <div>
            <div className="mb-8 rounded-xl border border-dashed p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-yellow-500/10 text-yellow-600">
                <ForwardedIconComponent name="Info" className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-bold">No Agents Published Yet</h3>
              <p className="mt-2 text-sm text-muted-foreground max-w-lg mx-auto">
                No developer has published an agent flow to the Client dashboard. Below are the recommended agent templates ready for activation in the Developer workspace.
              </p>
            </div>

            <h2 className="mb-6 text-2xl font-bold tracking-tight">
              Recommended SAP Agent Templates
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {DEFAULT_TEMPLATES.map((template, idx) => (
                <div
                  key={idx}
                  className="flex flex-col justify-between rounded-xl border bg-card/40 p-6 opacity-85 shadow-sm hover:opacity-100 transition-opacity"
                >
                  <div>
                    <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                      <ForwardedIconComponent
                        name={template.icon}
                        className="h-5 w-5"
                      />
                    </div>
                    <h3 className="text-lg font-bold tracking-tight text-foreground">
                      {template.name}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {template.description}
                    </p>
                  </div>
                  <div className="mt-6 border-t pt-4">
                    <div className="mb-4 flex items-center justify-between text-xs text-muted-foreground">
                      <span>Owner: {template.createdBy}</span>
                      <span className="font-semibold text-primary">Template</span>
                    </div>
                    <Button variant="outline" className="w-full pointer-events-none" disabled>
                      Waiting for Developer Activation
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
