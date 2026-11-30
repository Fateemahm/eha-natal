import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const states = await prisma.state.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        facilities: {
          orderBy: { name: "asc" },
          select: {
            id: true,
            name: true,
            address: true,
            stateId: true,
          },
        },
      },
    });

    return NextResponse.json({ states }, { status: 200 });
  } catch (error) {
    console.error("Fetch states error:", error);

    return NextResponse.json(
      { message: "Unable to retrieve states." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const { name, createdBy } = await request.json();

    const state = await prisma.state.create({
      data: {
        name,
        createdBy
      },
    });

    return NextResponse.json({ state }, { status: 201 });
  } catch (error) {
    console.error("Create state error:", error);

    return NextResponse.json(
      { message: "Unable to create state." },
      { status: 500 }
    );
  }
}
