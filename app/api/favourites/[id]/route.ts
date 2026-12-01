import { apiError, withUser } from "@/lib/api";
import { saveFavourite } from "@/lib/favourites";

type Context = { params: Promise<{ id: string }> };

function setSaved({ params }: Context, saved: boolean) {
  return withUser(async (user) => {
    const { id } = await params;
    const error = await saveFavourite(user.id, id, saved);
    return error ? apiError(error.error, error.status) : Response.json({ success: true });
  });
}

export function PUT(_request: Request, context: Context) {
  return setSaved(context, true);
}

export function DELETE(_request: Request, context: Context) {
  return setSaved(context, false);
}
