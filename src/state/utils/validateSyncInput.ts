import {core, z, type ZodObject} from "zod";

function deleteValue(input: unknown, path: PropertyKey[], key?: PropertyKey | string): void {
  let obj: unknown | null = input;
  for (let pathKeyIndex = 0; pathKeyIndex < path.length; pathKeyIndex++) {
    const pathKey = path[pathKeyIndex];
    if (pathKey !== undefined && obj?.hasOwnProperty(pathKey)) {
      // @ts-ignore
      obj = obj[pathKey];
    } else {
      obj = null;
      break;
    }
  }
  if (obj !== null && key !== undefined) {
    try {
      // @ts-ignore
      delete obj[key];
    } catch (e) {
      // ignore it if this fails for some reason I haven't considered
    }
  }
}

// Try to parse the stored value against the strict schema, delete any values that are flagged by rules, and then
//   confirm the stripped down input satisfies the deep partial version of the schema.
// This is specifically to facilitate loading locally stored data with minimal data loss if the user decided to meddle
//   with it for some reason, after which the legendstate initialisation fills in any holes with default values.
export function validateSyncInput<Shape extends core.$ZodLooseShape, ShapePartial extends core.$ZodLooseShape>(
  schema: ZodObject<Shape>,
  schemaPartial: ZodObject<ShapePartial>,
  input: unknown,
) {
  try {
    return schema.parse(input);
  } catch (err) {
    if (err instanceof z.ZodError) {
      for (const issue of err.issues) {
        if (issue.code === 'unrecognized_keys') {
          for (const key of issue.keys) {
            deleteValue(input, issue.path, key);
          }
        } else {
          deleteValue(input, issue.path.slice(0, -1), issue.path[issue.path.length - 1]);
        }
      }
      return schemaPartial.parse(input);
    } else {
      throw new Error(`Unexpected error: ${err}`);
    }
  }
}
