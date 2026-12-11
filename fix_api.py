with open(r"C:\Users\prash\Desktop\NITIN\TL\frontend\src\services\api.ts", "r", encoding="utf-8") as f:
    lines = f.readlines()
bt = chr(96)
new_lines = [
"  async delete(id: string): Promise<void> {\n",
"    // id is the backend UUID (invoiceNo) passed directly from DashboardPage\n",
"    await fetchApi<void>(" + bt + "/entries/${id}" + bt + ", { method: \"DELETE\" });\n",
"  },\n"
]
lines[155:162] = new_lines
with open(r"C:\Users\prash\Desktop\NITIN\TL\frontend\src\services\api.ts", "w", encoding="utf-8") as f:
    f.writelines(lines)
print("Done!")
