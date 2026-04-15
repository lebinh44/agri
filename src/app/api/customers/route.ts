// app/api/customers/route.ts
import { NextRequest } from "next/server";
import { successResponse, handleApiError } from "@/src/lib/api-response";
import { requireAuth } from "@/src/lib/auth";
import {
  CreateCustomerSchema,
  CustomerQuerySchema,
} from "@/src/shared/schemas/customer.schema";
import * as customerService from "@/src/features/customers/services/customer.service";

export async function GET(req: NextRequest) {
  try {
    await requireAuth();
    const params = Object.fromEntries(req.nextUrl.searchParams);
    const query = CustomerQuerySchema.parse(params);
    const result = await customerService.getCustomers(query);
    return successResponse(result.items, result.meta);
  } catch (e) {
    return handleApiError(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAuth();
    const body = await req.json();
    const input = CreateCustomerSchema.parse(body);
    const customer = await customerService.createCustomer(input);
    return successResponse(customer, undefined, 201);
  } catch (e) {
    return handleApiError(e);
  }
}
