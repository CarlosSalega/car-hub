import { type NextRequest, NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth";
import { revalidateBrands, revalidateModels } from "@/lib/cache";
import { prisma } from "@/lib/db";

/**
 * One model.
 *
 * Both halves of the anchor are read by id: the model itself, and the brand it is
 * being moved to. There is no second catalogue for either to belong to.
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await requireAdmin();

    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { id } = await params;
    const data = await request.json();

    if (!data.name?.trim()) {
      return NextResponse.json(
        { error: "El nombre del modelo es requerido" },
        { status: 400 },
      );
    }

    if (!data.brandId?.trim()) {
      return NextResponse.json(
        { error: "La marca es requerida" },
        { status: 400 },
      );
    }

    const existing = await prisma.model.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Modelo no encontrado" },
        { status: 404 },
      );
    }

    const brand = await prisma.brand.findUnique({
      where: { id: data.brandId },
    });

    if (!brand) {
      return NextResponse.json(
        { error: "La marca no existe" },
        { status: 404 },
      );
    }

    const existingModel = await prisma.model.findUnique({
      where: {
        name_brandId: {
          name: data.name.trim(),
          brandId: data.brandId,
        },
      },
    });

    if (existingModel && existingModel.id !== id) {
      return NextResponse.json(
        { error: "Ya existe un modelo con este nombre para esta marca" },
        { status: 409 },
      );
    }

    const model = await prisma.model.update({
      where: { id },
      data: {
        name: data.name.trim(),
        brandId: data.brandId,
      },
      include: { brand: true },
    });

    await prisma.log.create({
      data: {
        action: "UPDATE",
        entity: "Model",
        entityId: model.id,
        userId: auth.session.user.id,
      },
    });

    revalidateModels();
    revalidateBrands();

    return NextResponse.json({ success: true, model });
  } catch (error) {
    console.error("[MODELS] Error al actualizar el modelo:", error);
    return NextResponse.json(
      { error: "Error al actualizar el modelo" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await requireAdmin();

    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { id } = await params;

    const model = await prisma.model.findUnique({
      where: { id },
      include: {
        _count: {
          select: { cars: true },
        },
      },
    });

    if (!model) {
      return NextResponse.json(
        { error: "Modelo no encontrado" },
        { status: 404 },
      );
    }

    if (model._count.cars > 0) {
      return NextResponse.json(
        {
          error: "No se puede eliminar el modelo porque tiene autos asociados",
        },
        { status: 400 },
      );
    }

    await prisma.model.delete({
      where: { id },
    });

    await prisma.log.create({
      data: {
        action: "DELETE",
        entity: "Model",
        entityId: id,
        userId: auth.session.user.id,
      },
    });

    revalidateModels();
    revalidateBrands();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[MODELS] Error al eliminar el modelo:", error);
    return NextResponse.json(
      { error: "Error al eliminar el modelo" },
      { status: 500 },
    );
  }
}
