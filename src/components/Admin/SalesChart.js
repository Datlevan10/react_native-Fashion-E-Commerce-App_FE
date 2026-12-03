import React from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";
import { FontAwesome5 } from "@expo/vector-icons";
import Colors from "../../styles/Color";

const { width } = Dimensions.get("window");

// Simple chart component since we don't have complex charting libraries
const SalesChart = ({ data = [] }) => {
  const chartData = Array.isArray(data) ? data : [];

  if (chartData.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Daily sales</Text>
        <Text style={styles.emptyState}>Daily sales data is not available from the current report API.</Text>
      </View>
    );
  }

  const maxValue = Math.max(...chartData.map(item => item.sales));
  const chartWidth = width - 80;
  const barWidth = chartWidth / chartData.length - 10;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Doanh số tuần này</Text>
        <FontAwesome5 name="chart-line" size={16} color={Colors.primary} />
      </View>

      <View style={styles.chartContainer}>
        <View style={styles.chart}>
          {chartData.map((item, index) => {
            const barHeight = (item.sales / maxValue) * 120;
            return (
              <View key={index} style={styles.barContainer}>
                <View style={styles.barColumn}>
                  <Text style={styles.valueText}>VND {Number(item.sales).toLocaleString("vi-VN")}</Text>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: barHeight,
                        width: barWidth,
                        backgroundColor: Colors.primary,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.dayText}>{item.day}</Text>
              </View>
            );
          })}
        </View>
      </View>

      <View style={styles.summary}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Tổng doanh số</Text>
          <Text style={styles.summaryValue}>
            VND {chartData.reduce((sum, item) => sum + Number(item.sales || 0), 0).toLocaleString("vi-VN")}
          </Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Trung bình</Text>
          <Text style={styles.summaryValue}>
            VND {Math.round(chartData.reduce((sum, item) => sum + Number(item.sales || 0), 0) / chartData.length).toLocaleString("vi-VN")}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.whiteColor,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: Colors.blackColor,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  emptyState: { color: Colors.textSecondary, paddingVertical: 16 },
  chartContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  chart: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: 150,
    justifyContent: "space-around",
    width: "100%",
  },
  barContainer: {
    alignItems: "center",
    flex: 1,
  },
  barColumn: {
    alignItems: "center",
    height: 130,
    justifyContent: "flex-end",
  },
  bar: {
    borderRadius: 4,
    marginTop: 5,
  },
  valueText: {
    fontSize: 10,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  dayText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 8,
    fontWeight: "500",
  },
  summary: {
    flexDirection: "row",
    justifyContent: "space-around",
    borderTopWidth: 1,
    borderTopColor: Colors.borderColor,
    paddingTop: 16,
  },
  summaryItem: {
    alignItems: "center",
  },
  summaryLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
});

export default SalesChart;
