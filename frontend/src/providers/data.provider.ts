import { apiClient } from "src/clients/api.client";
import { CreateParams, DeleteOneParams, GetListParams, GetOneParams, UpdateParams } from "src/types/data-provider.type";
import { PageOf } from "src/types/page-of.type";

/** Every request to the backend goes through here. */
export const dataProvider = {
  async getList<TData, TParams = never>({ resource, params }: GetListParams<TParams>) {
    const { data } = await apiClient.get<PageOf<TData>>(resource, { params });
    return data;
  },

  async getOne<TData>({ resource, id }: GetOneParams) {
    const { data } = await apiClient.get<TData>(`${resource}/${id}`);
    return data;
  },

  async create<TData, TVariables = never>({ resource, variables }: CreateParams<TVariables>) {
    const { data } = await apiClient.post<TData>(resource, variables);
    return data;
  },

  async update<TData, TVariables>({ resource, id, variables, keepalive }: UpdateParams<TVariables>) {
    const { data } = await apiClient.patch<TData>(`${resource}/${id}`, variables, {
      fetchOptions: { keepalive },
    });
    return data;
  },

  async deleteOne({ resource, id }: DeleteOneParams) {
    await apiClient.delete(`${resource}/${id}`);
  },
};
