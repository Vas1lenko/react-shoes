import { useState, useEffect } from "react";
import reactLogo from "./assets/react.svg";
import "./App.css";

const baseUrl = "http://localhost:3000";

type Post = {
  userId: number;
  id: number;
  title: string;
  body: string;
};

type User = {
  id: number;
  name: string;
  email: string;
  phone: string;
  website: string;
};

type UsersState = User[] | null;
type PostsState = Post[] | null;
type FetchErrorState = Error | null;

function App() {
  const [posts, setPosts] = useState<PostsState>(null);
  const [users, setUsers] = useState<UsersState>(null);
  const [selectedUserId, selectUserId] = useState<number | null>(null);

  const [isLoading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<FetchErrorState>(null);

  // новое - очистка при каждом запросе
  useEffect(() => {
    setLoading(true);
    setFetchError(null); // 🆕

    fetch(baseUrl + "/users")
      .then((response) => {
        if (!response.ok)
          throw new Error("Error with status " + response.statusText);
        return response.json();
      })
      .then((data: User[]) => setUsers(data))
      .catch((error) => setFetchError(error))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (selectedUserId === null) return;

    setLoading(true);
    setFetchError(null); // новое - очистка ошибок
    setPosts(null); // новое - очстка постов

    // новое - получаем 5 посто
    const params = new URLSearchParams({
      userId: String(selectedUserId),
      _sort: "id",
      _order: "desc",
      _limit: "5",
    });

    fetch(`${baseUrl}/posts?${params.toString()}`) // новое - фильтр и получение 5ти постов
      .then((response) => {
        if (!response.ok)
          throw new Error("Error with status " + response.statusText);
        return response.json();
      })
      .then((data: Post[]) => setPosts(data))
      .catch((error) => setFetchError(error))
      .finally(() => setLoading(false));
  }, [selectedUserId]);

  return (
    <>
      <section className="users">
        {!users && !isLoading && <p>No users found...</p>}

        {users?.map((user) => (
          <section
            className="user"
            key={user.id}
            onClick={() => selectUserId(user.id)}
            style={{
              cursor: "pointer",
              border: "2px solid",
              borderRadius: 12,
              padding: 10,
              marginBottom: 8,
              borderColor: selectedUserId !== user.id ? "white" : "green", // новое - подсветка рамки
            }}
          >
            <h3>{user.name}</h3>
            <p>email: {user.email}</p>
            <p>phone: {user.phone}</p>
            <p>{user.website}</p>
          </section>
        ))}
      </section>

      <main className="posts">
        <h2>Posts</h2>

        {selectedUserId === null && <p>Please, select user!</p>}
        {selectedUserId !== null && posts === null && !isLoading && (
          <p>У пользователя пока нет постов.</p> /*новое - если нет постов*/
        )}

        {posts?.map((post) => (
          <section
            key={post.id}
            style={{
              border: "1px solid #333",
              borderRadius: 12,
              padding: 12,
              marginBottom: 10,
            }}
          >
            <h3 style={{ marginTop: 0 }}>{post.title}</h3>
            <p>{post.body}</p>
          </section>
        ))}
      </main>

      {fetchError && <section className="error">{fetchError.message}</section>}

      {isLoading && (
        <img src={reactLogo} className="logo spinner" alt="spinner" /> // нове - ошибки и логотип
      )}
    </>
  );
}

export default App;
