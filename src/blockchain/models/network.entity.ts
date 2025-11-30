export class Network {
  public readonly nodes: Set<string>;

  constructor() {
    this.nodes = new Set();
  }

  public addNode(node: string): void {
    this.nodes.add(node);
  }

  public getNodes(): string[] {
    return Array.from(this.nodes);
  }
}
