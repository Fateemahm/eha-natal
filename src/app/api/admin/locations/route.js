import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  if (!session.user.isAdmin) {
    return NextResponse.json({ message: "Forbidden." }, { status: 403 });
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
    console.error("Fetch admin locations error:", error);
    return NextResponse.json(
      { message: "Unable to retrieve states and facilities." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  if (!session.user.isAdmin) {
    return NextResponse.json({ message: "Forbidden." }, { status: 403 });
  }

  try {
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { message: "Invalid location details." },
        { status: 400 }
      );
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";

    if (!name || name.length > 120) {
      return NextResponse.json(
        { message: "Enter a name between 1 and 120 characters." },
        { status: 400 }
      );
    }

    if (body.type === "state") {
      const state = await prisma.state.create({
        data: { name, createdBy: session.user.id },
        select: { id: true, name: true },
      });

      return NextResponse.json({ state }, { status: 201 });
    }

    if (body.type === "facility") {
      const stateId =
        typeof body.stateId === "string" ? body.stateId.trim() : "";
      if (!stateId) {
        return NextResponse.json(
          { message: "Select a state for this facility." },
          { status: 400 }
        );
      }

      const stateExists = await prisma.state.findUnique({
        where: { id: stateId },
        select: { id: true },
      });
      if (!stateExists) {
        return NextResponse.json(
          { message: "The selected state was not found." },
          { status: 400 }
        );
      }

      const optionalText = (value) =>
        typeof value === "string" && value.trim() ? value.trim() : null;
      const email = optionalText(body.email);
      const address = optionalText(body.address);
      const phone = optionalText(body.phone);
      if (
        (email && email.length > 254) ||
        (address && address.length > 300) ||
        (phone && phone.length > 40)
      ) {
        return NextResponse.json(
          { message: "Contact details exceed the allowed length." },
          { status: 400 }
        );
      }

      const facility = await prisma.healthcareFacility.create({
        data: {
          name,
          stateId,
          address,
          phone,
          email,
        },
        select: {
          id: true,
          name: true,
          stateId: true,
          address: true,
          phone: true,
          email: true,
        },
      });

      return NextResponse.json({ facility }, { status: 201 });
    }

    return NextResponse.json(
      { message: "Choose whether to add a state or a facility." },
      { status: 400 }
    );
  } catch (error) {
    if (error?.code === "P2002") {
      return NextResponse.json(
        { message: "A state with that name already exists." },
        { status: 409 }
      );
    }

    console.error("Create admin location error:", error);
    return NextResponse.json(
      { message: "Unable to add the location." },
      { status: 500 }
    );
  }
}
