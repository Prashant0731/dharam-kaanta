with open(r"C:\Users\prash\Desktop\NITIN\TL\frontend\src\types\index.ts", "r", encoding="utf-8") as f:
    content = f.read()

# Update the Settings interface to add timezone and timeFormat
old = """export interface Settings {
  title: string;
  subtitle: string;
  address: string;
  gst: string;
  logo: string;
  operators: string[];
  activeOperator: string;
  materials: string[];
  parties: string[];
  vehicles: string[];
  pin: string;
  seeded: boolean;
  [key: string]: string | string[] | boolean;
}"""

new = """export interface Settings {
  title: string;
  subtitle: string;
  address: string;
  gst: string;
  logo: string;
  operators: string[];
  activeOperator: string;
  materials: string[];
  parties: string[];
  vehicles: string[];
  pin: string;
  seeded: boolean;
  timezone: string;
  timeFormat: "12h" | "24h";
  [key: string]: string | string[] | boolean;
}"""

content = content.replace(old, new)

with open(r"C:\Users\prash\Desktop\NITIN\TL\frontend\src\types\index.ts", "w", encoding="utf-8") as f:
    f.write(content)

print("Done!")
