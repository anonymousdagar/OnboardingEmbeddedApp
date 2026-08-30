export interface EmployeeRepository {
  getNextEmployeeId(): Promise<string>;
}

