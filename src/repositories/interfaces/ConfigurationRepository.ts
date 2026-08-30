export interface ConfigurationRepository {
  listDepartments(): Promise<string[]>;
}
