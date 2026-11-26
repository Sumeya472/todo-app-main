import { useEffect, useMemo, useState } from "react";
import { Check, Moon, Sun, X } from "lucide-react";
import type { Todo, FilterType } from "./types";

const STORAGE_KEY = "frontend-mentor-todos";

const initialTodos: Todo[] = [
  { id: 1, text: "Complete online JavaScript course", completed: true },
  { id: 2, text: "Jog around the park 3x", completed: false },
  { id: 3, text: "10 minutes meditation", completed: false },
  { id: 4, text: "Read for 1 hour", completed: false },
  { id: 5, text: "Pick up groceries", completed: false },
  { id: 6, text: "Complete Todo App on Frontend Mentor", completed: false },
];

function App() {
  const [todos, setTodos] = useState<Todo[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : initialTodos;
    } catch {
      return initialTodos;
    }
  });

  const [input, setInput] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");

  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("todo-theme") === "dark";
  });

  const [draggedId, setDraggedId] = useState<number | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    localStorage.setItem("todo-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const remainingTodos = todos.filter((todo) => !todo.completed).length;

  const filteredTodos = useMemo(() => {
    if (filter === "active") {
      return todos.filter((todo) => !todo.completed);
    }

    if (filter === "completed") {
      return todos.filter((todo) => todo.completed);
    }

    return todos;
  }, [todos, filter]);

  const addTodo = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedInput = input.trim();

    if (!trimmedInput) return;

    const newTodo: Todo = {
      id: Date.now(),
      text: trimmedInput,
      completed: false,
    };

    setTodos((prev) => [newTodo, ...prev]);
    setInput("");
  };

  const toggleTodo = (id: number) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo,
      ),
    );
  };

  const deleteTodo = (id: number) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  };

  const clearCompleted = () => {
    setTodos((prev) => prev.filter((todo) => !todo.completed));
  };

  const handleDragStart = (id: number) => {
    setDraggedId(id);
  };

  const handleDragOver = (
    e: React.DragEvent<HTMLDivElement>,
    targetId: number,
  ) => {
    e.preventDefault();

    if (draggedId === null || draggedId === targetId) return;

    setTodos((prev) => {
      const draggedIndex = prev.findIndex((todo) => todo.id === draggedId);

      const targetIndex = prev.findIndex((todo) => todo.id === targetId);

      if (draggedIndex === -1 || targetIndex === -1) return prev;

      const updatedTodos = [...prev];
      const [draggedTodo] = updatedTodos.splice(draggedIndex, 1);

      updatedTodos.splice(targetIndex, 0, draggedTodo);

      return updatedTodos;
    });
  };

  const handleDragEnd = () => {
    setDraggedId(null);
  };

  const filters: FilterType[] = ["all", "active", "completed"];

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        darkMode ? "dark bg-[#171823]" : "bg-[#fafafa]"
      }`}
    >
      <div
        className={`absolute inset-x-0 top-0 h-[300px] bg-cover bg-center ${
          darkMode ?
            "bg-[url('/images/bg-desktop-dark.jpg')]"
          : "bg-[url('/images/bg-desktop-light.jpg')]"
        }`}
      />

      <main className="relative z-10 mx-auto w-full max-w-[540px] px-6 pb-20 pt-[70px] sm:pt-[78px]">
        <header className="mb-8 flex items-center justify-between">
          <h1 className="text-[36px] font-bold tracking-[12px] text-white">
            TODO
          </h1>

          <button
            type="button"
            onClick={() => setDarkMode((prev) => !prev)}
            aria-label="Toggle theme"
            className="text-white transition hover:scale-110"
          >
            {darkMode ?
              <Sun size={26} />
            : <Moon size={26} />}
          </button>
        </header>

        <form
          onSubmit={addTodo}
          className={`mb-6 flex items-center gap-4 rounded-md px-5 py-[18px] shadow-lg ${
            darkMode ? "bg-[#25273c]" : "bg-white"
          }`}
        >
          <div
            className={`h-6 w-6 shrink-0 rounded-full border ${
              darkMode ? "border-[#393a4c]" : "border-[#e4e5f1]"
            }`}
          />

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Create a new todo..."
            className={`w-full bg-transparent text-[18px] outline-none ${
              darkMode ?
                "text-[#cacde8] placeholder:text-[#777a92]"
              : "text-[#494c6b] placeholder:text-[#9495a5]"
            }`}
          />
        </form>

        <section
          className={`overflow-hidden rounded-md shadow-xl ${
            darkMode ? "bg-[#25273c]" : "bg-white"
          }`}
        >
          {filteredTodos.length === 0 ?
            <p
              className={`p-8 text-center text-sm ${
                darkMode ? "text-[#777a92]" : "text-[#9495a5]"
              }`}
            >
              No todos here!
            </p>
          : filteredTodos.map((todo) => (
              <div
                key={todo.id}
                draggable
                onDragStart={() => handleDragStart(todo.id)}
                onDragOver={(e) => handleDragOver(e, todo.id)}
                onDragEnd={handleDragEnd}
                className={`group flex cursor-grab items-center gap-4 border-b px-5 py-[18px] active:cursor-grabbing ${
                  darkMode ? "border-[#393a4c]" : "border-[#e4e5f1]"
                } ${draggedId === todo.id ? "opacity-40" : "opacity-100"}`}
              >
                <button
                  type="button"
                  onClick={() => toggleTodo(todo.id)}
                  aria-label="Toggle completion"
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition ${
                    todo.completed ?
                      "border-transparent bg-gradient-to-br from-[#57ddff] to-[#c058f3]"
                    : darkMode ? "border-[#393a4c] hover:border-[#8b5cf6]"
                    : "border-[#e4e5f1] hover:border-[#8b5cf6]"
                  }`}
                >
                  {todo.completed && (
                    <Check size={14} color="white" strokeWidth={3} />
                  )}
                </button>

                <span
                  className={`flex-1 text-[16px] transition-colors ${
                    todo.completed ?
                      darkMode ? "text-[#4d5067] line-through"
                      : "text-[#d1d2da] line-through"
                    : darkMode ? "text-[#cacde8]"
                    : "text-[#494c6b]"
                  }`}
                >
                  {todo.text}
                </span>

                <button
                  type="button"
                  onClick={() => deleteTodo(todo.id)}
                  aria-label="Delete todo"
                  className="text-[#9495a5] opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <X size={20} />
                </button>
              </div>
            ))
          }

          <div
            className={`flex items-center justify-between px-5 py-4 text-[14px] ${
              darkMode ? "text-[#777a92]" : "text-[#9495a5]"
            }`}
          >
            <span>{remainingTodos} items left</span>

            <div className="hidden items-center gap-4 sm:flex">
              {filters.map((filterOption) => (
                <button
                  key={filterOption}
                  onClick={() => setFilter(filterOption)}
                  className={`font-bold capitalize transition ${
                    filter === filterOption ? "text-[#3a7bfd]" : (
                      "hover:text-[#494c6b]"
                    )
                  }`}
                >
                  {filterOption}
                </button>
              ))}
            </div>

            {}
            <button
              onClick={clearCompleted}
              className="transition hover:text-[#494c6b] dark:hover:text-[#cacde8]"
            >
              Clear Completed
            </button>
          </div>
        </section>

        {}
        <div
          className={`mt-4 flex justify-center gap-6 rounded-md px-5 py-4 shadow-md sm:hidden ${
            darkMode ? "bg-[#25273c]" : "bg-white"
          }`}
        >
          {filters.map((filterOption) => (
            <button
              key={filterOption}
              onClick={() => setFilter(filterOption)}
              className={`font-bold capitalize ${
                filter === filterOption ? "text-[#3a7bfd]"
                : darkMode ? "text-[#777a92]"
                : "text-[#9495a5]"
              }`}
            >
              {filterOption}
            </button>
          ))}
        </div>

        {}
        <p
          className={`mt-12 text-center text-sm ${
            darkMode ? "text-[#777a92]" : "text-[#9495a5]"
          }`}
        >
          Drag and drop to reorder list
        </p>
      </main>
    </div>
  );
}

export default App;
