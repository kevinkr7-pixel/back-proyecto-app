export interface DepartmentResponse {
    id: string;
    code: string;
    name: string;
}
export interface CityResponse {
    id: string;
    code: string;
    name: string;
    status: boolean;
    departmentId: string;
    department: DepartmentResponse;
}
