import {cn} from "@/lib/utils.ts";
import {chunkArray} from "@/utils/chunkArray.ts";
import {LegendList} from "@legendapp/list/react";
import * as React from "react";
import {useMemo} from "react";

interface GapClasses {
  headerHeight: string;
  leftPadding: string;
  rightPadding: string;
  horizontalPadding: string;
  gap: string;
}

// Have to write this out in full for Tailwind to find it
const gapToClassesMap: Record<string, GapClasses> = {
  1: {
    headerHeight: 'h-1',
    leftPadding: 'pl-1',
    rightPadding: 'pr-scrollbar-padding-1',
    horizontalPadding: 'px-1',
    gap: 'gap-1',
  },
  2: {
    headerHeight: 'h-2',
    leftPadding: 'pl-2',
    rightPadding: 'pr-scrollbar-padding-2',
    horizontalPadding: 'px-2',
    gap: 'gap-2',
  },
  4: {
    headerHeight: 'h-4',
    leftPadding: 'pl-4',
    rightPadding: 'pr-scrollbar-padding-4',
    horizontalPadding: 'px-4',
    gap: 'gap-4',
  },
  8: {
    headerHeight: 'h-8',
    leftPadding: 'pl-8',
    rightPadding: 'pr-scrollbar-padding-8',
    horizontalPadding: 'px-8',
    gap: 'gap-8',
  },
};

function getGapClasses(gap: number) {
  const gapClasses = gapToClassesMap[gap];
  if (!gapClasses) {
    throw new Error(`Unable to get gap classes for ${gap}. Manually add them to the code.`);
  }
  return gapClasses;
}

function VirtualListRow(
  {
    className,
    gap,
    ...props
  }: React.ComponentProps<"div"> & {
    gap: number;
  }
) {
  const gapClasses = getGapClasses(gap);
  return (
    <div
      className={cn(`grid grid-flow-col auto-cols-fr ${gapClasses.gap}`, className)}
      {...props}
    />
  )
}

export function VirtualList<ElementType>(
  {
    data,
    columnCount,
    renderElement,
    elementHeightClass,
    gap = 4,
  }: {
    data: ElementType[];
    columnCount: number;
    renderElement: (element: ElementType, key: React.Key) => React.ReactNode;
    elementHeightClass: string;
    gap?: number;
  }) {
  const rows = useMemo(() => {
    return chunkArray(data, columnCount);
  }, [data, columnCount]);
  // rowGap, estimatedItemSize and ListHeaderComponent are hardcoded due to laziness but should be calculated based on
  //   spacing CSS variable and the height class of the list elements
  // Due to LegendList behaviour quirks, columnCount is handled externally in combination with row elements to
  //   properly control the gap between individual elements
  const gapClasses = getGapClasses(gap);
  // Hardcoded because lazy but should react to changes in spacing CSS variable
  const spacing = 16 * 0.25; // 0.25rem
  const estimatedItemSize = parseInt(/\d+/.exec(elementHeightClass)?.toString() ?? '', 10) * spacing;

  return (
    <LegendList
      data={rows}
      renderItem={({item: row}) => {
        return (
          <VirtualListRow gap={gap}>
            {row.map((element, elementIndex) => (
              element ? renderElement(element, elementIndex) : <div key={elementIndex}/>
            ))}
          </VirtualListRow>
        );
      }}
      keyExtractor={(element, index) => index.toString()}
      numColumns={1}
      // recycleItems
      contentContainerStyle={{
        rowGap: gap * spacing,
      }}
      contentContainerClassName={gapClasses.rightPadding}
      getFixedItemSize={() => estimatedItemSize}
      className={`h-full isolate-scrollbar-context ${gapClasses.leftPadding}`}
      ListHeaderComponent={<div className={gapClasses.headerHeight}/>}
    />
  );
}
