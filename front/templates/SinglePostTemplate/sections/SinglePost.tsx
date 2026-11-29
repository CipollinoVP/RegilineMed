import { Navigate } from "react-router-dom";

// Блог был частью WordPress-интеграции и больше не используется.
// Шаблон оставлен заглушкой: все старые ссылки на посты ведут на 404.
export default function SinglePost() {
  return <Navigate to="/404" replace />;
}
