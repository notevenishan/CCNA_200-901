import { Puzzle, ScanEye, TextCursorInput, Zap, type LucideIcon } from "lucide-react";
import { data } from "./study";
import { fillBlanks } from "./fillBlanks";
import { exhibits } from "./exhibits";
import { matcherSets } from "./matchers";

export interface DrillMode {
  id: "flash" | "fill" | "match" | "exhibit";
  title: string;
  examType: string;
  description: string;
  count: string;
  icon: LucideIcon;
  prefix: string;
}

export const drillModes: DrillMode[] = [
  {
    id: "flash",
    title: "Flash-drill",
    examType: "Single / multi-select MCQ",
    description: "Every practice-bank pattern as a card. Recall and self-grade, or pick from four plausible answers.",
    count: `${data.patterns.length} cards`,
    icon: Zap,
    prefix: "d",
  },
  {
    id: "fill",
    title: "Fill in the blank",
    examType: "Code and CLI completion",
    description: "Complete requests, cURL, RESTCONF, Dockerfile, Ansible and Git from a token bank with look-alike distractors.",
    count: `${fillBlanks.length} exercises`,
    icon: TextCursorInput,
    prefix: "fb-",
  },
  {
    id: "match",
    title: "Drag and drop",
    examType: "Matching and sorting",
    description: "Status codes, planes, OSI layers, ports, DevNet resources, auth methods, renames and Git commands.",
    count: `${matcherSets.length} sets`,
    icon: Puzzle,
    prefix: "m-",
  },
  {
    id: "exhibit",
    title: "Read the exhibit",
    examType: "Exhibit-based questions",
    description: "The exhibit appears alone first: HTTP responses, YANG trees, diffs, playbooks, sequence diagrams, topologies.",
    count: `${exhibits.length} exhibits`,
    icon: ScanEye,
    prefix: "ex-",
  },
];
