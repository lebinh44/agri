// app/api/customers/[id]/route.ts
import { NextRequest } from "next/server";
import { successResponse, handleApiError } from "@/src/lib/api-response";
import { requireAuth } from "@/src/lib/auth";
import { UpdateCustomerSchema } from "@/src/shared/schemas/customer.schema";
import * as customerService from "@/src/features/customers/services/customer.service";

type Params = { params: { id: string } };

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    await requireAuth();
    const [customer, debtBalance] = await Promise.all([
      customerService.getCustomerById(params.id),
      customerService.getCustomerDebtBalance(params.id),
    ]);
    return successResponse({ ...customer, debtBalance });
  } catch (e) {
    return handleApiError(e);
  }
}

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    await requireAuth();
    const body = await req.json();
    const input = UpdateCustomerSchema.parse(body);
    const customer = await customerService.updateCustomer(params.id, input);
    return successResponse(customer);
  } catch (e) {
    return handleApiError(e);
  }
}
