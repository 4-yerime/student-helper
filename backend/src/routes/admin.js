const router = require("express").Router();
const { PrismaClient } = require("@prisma/client");
const { authMiddleware, adminMiddleware } = require("../middleware/auth");

const prisma = new PrismaClient();

router.use(authMiddleware, adminMiddleware);

router.get("/users", async (req, res) => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      username: true,
      role: true,
      createdAt: true,
      _count: { select: { lessons: true, quizSessions: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  res.json(users);
});

router.delete("/users/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (id === req.user.id)
    return res.status(400).json({ error: "Kendinizi silemezsiniz" });

  await prisma.user.delete({ where: { id } });
  res.json({ success: true });
});

router.patch("/users/:id/role", async (req, res) => {
  const { role } = req.body;
  if (!["user", "admin"].includes(role))
    return res.status(400).json({ error: "Geçersiz rol" });

  const user = await prisma.user.update({
    where: { id: Number(req.params.id) },
    data: { role },
    select: { id: true, username: true, role: true },
  });
  res.json(user);
});

router.get("/stats", async (req, res) => {
  const [userCount, lessonCount, cardCount, quizCount] = await Promise.all([
    prisma.user.count(),
    prisma.lesson.count(),
    prisma.flashcard.count(),
    prisma.quizSession.count(),
  ]);
  res.json({ userCount, lessonCount, cardCount, quizCount });
});

module.exports = router;
