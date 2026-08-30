export interface ClientRepository {
  getNextClientId(): Promise<string>;
}

