const router = require("express").Router();
const multer = require("multer");
const path = require("path");
const { PrismaClient } = require("@prisma/client");
const { authMiddleware } = require("../middleware/auth");
const { analyzeImageAndGenerateCards } = require("../services/gemini");

const prisma = new PrismaClient();

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

router.use(authMiddleware);

router.get("/", async (req, res) => {
  const lessons = await prisma.lesson.findMany({
    where: { userId: req.user.id },
    include: { _count: { select: { flashcards: true, photos: true } } },
    orderBy: { createdAt: "desc" },
  });
  res.json(lessons);
});

router.post("/", async (req, res) => {
  const { title } = req.body;
  if (!title) return res.status(400).json({ error: "Başlık gerekli" });

  const lesson = await prisma.lesson.create({
    data: { title, userId: req.user.id },
  });
  res.json(lesson);
});

router.get("/:id", async (req, res) => {
  const lesson = await prisma.lesson.findFirst({
    where: { id: Number(req.params.id), userId: req.user.id },
    include: { flashcards: true, photos: true },
  });
  if (!lesson) return res.status(404).json({ error: "Ders bulunamadı" });
  res.json(lesson);
});

router.delete("/:id", async (req, res) => {
  const lesson = await prisma.lesson.findFirst({
    where: { id: Number(req.params.id), userId: req.user.id },
  });
  if (!lesson) return res.status(404).json({ error: "Ders bulunamadı" });

  await prisma.lesson.delete({ where: { id: lesson.id } });
  res.json({ success: true });
});

router.post("/:id/upload", upload.single("photo"), async (req, res) => {
  const lesson = await prisma.lesson.findFirst({
    where: { id: Number(req.params.id), userId: req.user.id },
  });
  if (!lesson) return res.status(404).json({ error: "Ders bulunamadı" });
  if (!req.file) return res.status(400).json({ error: "Fotoğraf gerekli" });

  await prisma.photo.create({
    data: { lessonId: lesson.id, filePath: req.file.path },
  });

  try {
    const result = await analyzeImageAndGenerateCards(req.file.path);

    const cards = await prisma.flashcard.createMany({
      data: result.flashcards.map((c) => ({
        lessonId: lesson.id,
        question: c.question,
        answer: c.answer,
        topic: c.topic || "",
      })),
    });

    res.json({ success: true, cardCount: cards.count, topics: result.topics });
  } catch (err) {
    res.status(500).json({ error: "AI analizi başarısız: " + err.message });
  }
});

router.get("/:id/quiz", async (req, res) => {
  const flashcards = await prisma.flashcard.findMany({
    where: { lessonId: Number(req.params.id) },
    orderBy: { id: "asc" },
  });
  res.json(flashcards);
});

router.post("/:id/quiz/result", async (req, res) => {
  const { score, total } = req.body;
  const session = await prisma.quizSession.create({
    data: {
      userId: req.user.id,
      lessonId: Number(req.params.id),
      score: Number(score),
      total: Number(total),
    },
  });
  res.json(session);
});

module.exports = router;
