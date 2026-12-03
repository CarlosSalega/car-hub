import { NextResponse, type NextRequest } from "next/server";

import { requireAdmin, requireSession } from "@/lib/auth";
import { revalidateBrands } from "@/lib/cache";
import { prisma } from "@/lib/db";

/**
 * The catalogue's brands.
 *
 * The list is readable by any signed-in account because the car form fetches it
 * to build its selects; writing is the administrator's, because a brand is
 * catalogue configuration.
 *
 * There is no scope to resolve: one catalogue, one set of brands, and
 * `Brand.name` is unique on its own now.
 */
export async function GET() {
  try {
    const auth = await requireSession();

    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const brands = await prisma.brand.findMany({
      orderBy: { name: "asc" },
      include: {
        models: {
          orderBy: { name: "asc" },
        },
      },
    });
    return NextResponse.json(brands);
  } catch (error) {
    console.error("[BRANDS] Error al obtener las marcas:", error);
    return NextResponse.json(
      { error: "Error al obtener las marcas" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdmin();

    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const data = await request.json();
    if (!data.name?.trim()) {
      return NextResponse.json(
        { error: "El nombre de la marca es requerido" },
        { status: 400 },
      );
    }
    // One catalogue: a brand name is unique, full stop.
    const existingBrand = await prisma.brand.findUnique({
      where: { name: data.name.trim() },
    });
    if (existingBrand) {
      return NextResponse.json(
        { error: "Ya existe una marca con este nombre" },
        { status: 409 },
      );
    }
    const brand = await prisma.brand.create({
      data: {
        name: data.name.trim(),
        createdById: auth.session.user.id,
      },
      include: {
        models: {
          orderBy: { name: "asc" },
        },
      },
    });
    await prisma.log.create({
      data: {
        action: "CREATE",
        entity: "Brand",
        entityId: brand.id,
        userId: auth.session.user.id,
      },
    });
    revalidateBrands();
    return NextResponse.json({
      success: true,
      brand,
      message: "Marca creada exitosamente",
    });
  } catch (error) {
    console.error("[BRANDS] Error al crear la marca:", error);
    return NextResponse.json(
      { error: "Error al crear la marca" },
      { status: 500 },
    );
  }
}
