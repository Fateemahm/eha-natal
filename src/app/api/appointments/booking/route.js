import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json(
      { message: "Please sign in to book an appointment." },
      { status: 401 }
    );
  }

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
          },
        },
      },
    });

    return NextResponse.json({ states }, { status: 200 });
  } catch (error) {
    console.error("Fetch appointment booking options error:", error);
    return NextResponse.json(
      { message: "Unable to load states and health facilities." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json(
      { message: "Please sign in to book an appointment." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { message: "Invalid appointment details." },
        { status: 400 }
      );
    }

    const facilityId =
      typeof body.facilityId === "string" ? body.facilityId.trim() : "";
    const startAt =
      typeof body.startAt === "string" ? new Date(body.startAt) : null;

    if (
      !facilityId ||
      !startAt ||
      Number.isNaN(startAt.getTime()) ||
      ![0, 30].includes(startAt.getUTCMinutes()) ||
      startAt.getUTCSeconds() !== 0 ||
      startAt.getUTCMilliseconds() !== 0
    ) {
      return NextResponse.json(
        { message: "Choose a facility and a valid half-hour appointment time." },
        { status: 400 }
      );
    }

    if (startAt <= new Date()) {
      return NextResponse.json(
        { message: "Appointments must be booked for a future time." },
        { status: 400 }
      );
    }

    const facility = await prisma.healthcareFacility.findUnique({
      where: { id: facilityId },
      select: { id: true },
    });

    if (!facility) {
      return NextResponse.json(
        { message: "The selected health facility was not found." },
        { status: 404 }
      );
    }

    const endAt = new Date(startAt.getTime() + 30 * 60 * 1000);
    const appointment = await prisma.appointment.create({
      data: {
        userId: session.user.id,
        facilityId,
        startAt,
        endAt,
      },
      select: {
        id: true,
        status: true,
        startAt: true,
        endAt: true,
        facility: { select: { name: true } },
      },
    });

    return NextResponse.json({ appointment }, { status: 201 });
  } catch (error) {
    console.error("Create appointment booking error:", error);
    return NextResponse.json(
      { message: "Unable to book this appointment." },
      { status: 500 }
    );
  }
}
