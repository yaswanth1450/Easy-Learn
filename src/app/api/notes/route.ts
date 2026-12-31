import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createNoteSchema = z.object({
  lessonId: z.string().min(1),
  timestamp: z.number().int().min(0).default(0),
  content: z.string().trim().min(1, "Note cannot be empty").max(2000),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = createNoteSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid note" },
      { status: 400 }
    );
  }

  const note = await prisma.note.create({
    data: {
      userId: session.user.id,
      lessonId: parsed.data.lessonId,
      timestamp: parsed.data.timestamp,
      content: parsed.data.content,
    },
  });

  return NextResponse.json({ note }, { status: 201 });
}

export async function DELETE(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing note id" }, { status: 400 });
  }

  await prisma.note.deleteMany({
    where: { id, userId: session.user.id },
  });

  return NextResponse.json({ deleted: true });
}
