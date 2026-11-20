export interface Todo {
  id: number;
  title: string;
  done: boolean;
}

// Keeps todos in memory. Good enough for a demo: they reset when the app restarts.
export class TodoStore {
  private todos: Todo[] = [];
  private nextId = 1;

  list(): Todo[] {
    return this.todos;
  }

  add(title: string): Todo {
    const todo = { id: this.nextId++, title, done: false };
    this.todos.push(todo);
    return todo;
  }

  update(id: number, changes: { title?: string; done?: boolean }): Todo | undefined {
    const todo = this.todos.find((t) => t.id === id);
    if (!todo) return undefined;
    if (changes.title !== undefined) todo.title = changes.title;
    if (changes.done !== undefined) todo.done = changes.done;
    return todo;
  }

  remove(id: number): boolean {
    const before = this.todos.length;
    this.todos = this.todos.filter((t) => t.id !== id);
    return this.todos.length < before;
  }
}
