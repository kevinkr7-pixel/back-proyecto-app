export interface ProgramSubjectResponse {
    id: string;
    name: string;
    code: string;
    description: string | null;
    isActive: boolean;
    createdByUserId: string | null;
}
export interface ProgramResponse {
    id: string;
    name: string;
    code: string;
    description: string | null;
    isActive: boolean;
    createdByUserId: string | null;
    subjects: ProgramSubjectResponse[];
}
