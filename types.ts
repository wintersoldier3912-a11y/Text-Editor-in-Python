export interface Requirement {
  id: string;
  text: string;
  completed: boolean;
  category: 'core' | 'non-functional' | 'optional' | 'tests';
}

export interface Milestone {
  id: number;
  title: string;
  items: string[];
}

export interface FileNode {
  name: string;
  type: 'file' | 'folder';
  children?: FileNode[];
}

export interface CodeFile {
  filename: string;
  language: string;
  content: string;
}

export interface ProjectData {
  summary: {
    title: string;
    domain: string;
    aim: string;
    learningOutcomes: string[];
  };
  requirements: Requirement[];
  milestones: Milestone[];
  structure: FileNode[];
  starterCode: CodeFile[];
  rubric: {
    category: string;
    weight: string;
    details: string;
  }[];
}