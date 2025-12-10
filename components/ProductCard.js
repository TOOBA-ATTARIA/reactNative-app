// components/ProductCard.js
import React, { forwardRef } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Swipeable from "react-native-gesture-handler/Swipeable";

const ProductCard = forwardRef(({ 
  item, 
  onPress, 
  onEdit, 
  onDelete,
  onSwipeableOpen 
}, ref) => {
  // Format price with commas
  const formatPrice = (price) => {
    return price?.toLocaleString('en-PK', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }) || '0';
  };

  // Stock status
  const getStockStatus = (stock) => {
    if (stock === 0) return { text: "Out of Stock", color: "#DC2626", bg: "#FEF2F2" };
    if (stock <= 10) return { text: "Low Stock", color: "#D97706", bg: "#FEF3C7" };
    return { text: "In Stock", color: "#059669", bg: "#D1FAE5" };
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Product",
      `Are you sure you want to delete "${item.name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive",
          onPress: () => onDelete && onDelete(item)
        }
      ]
    );
  };

  const renderRightActions = () => {
    return (
      <View style={styles.actionsContainer}>
        {onEdit && (
          <TouchableOpacity 
            style={[styles.actionButton, styles.editButton]}
            onPress={() => onEdit(item)}
          >
            <Ionicons name="pencil" size={22} color="#fff" />
            <Text style={styles.actionText}>Edit</Text>
          </TouchableOpacity>
        )}
        
        {onDelete && (
          <TouchableOpacity 
            style={[styles.actionButton, styles.deleteButton]}
            onPress={handleDelete}
          >
            <Ionicons name="trash-bin" size={22} color="#fff" />
            <Text style={styles.actionText}>Delete</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const stockStatus = getStockStatus(item.stock);

  return (
    <Swipeable
      ref={ref}
      renderRightActions={(onEdit || onDelete) ? renderRightActions : null}
      friction={2}
      rightThreshold={40}
      onSwipeableOpen={onSwipeableOpen}
    >
      <TouchableOpacity onPress={onPress} style={styles.cardContainer} activeOpacity={0.7}>
        {/* Card Content */}
        <View style={styles.card}>
          {/* Product Image/Icon */}
          <View style={styles.imageContainer}>
            <View style={styles.imagePlaceholder}>
              <Ionicons name="cube-outline" size={32} color="#7C3AED" />
            </View>
            
            {/* Stock Badge */}
            <View style={[styles.stockBadge, { backgroundColor: stockStatus.bg }]}>
              <Text style={[styles.stockText, { color: stockStatus.color }]}>
                {item.stock} units
              </Text>
            </View>
          </View>

          {/* Product Details */}
          <View style={styles.detailsContainer}>
            {/* Product Name and Price Row */}
            <View style={styles.titleRow}>
              <Text style={styles.productName} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.productPrice}>
                ₨ {formatPrice(item.price)}
              </Text>
            </View>

            {/* Description */}
            {item.description && (
              <Text style={styles.productDescription} numberOfLines={2}>
                {item.description}
              </Text>
            )}

            {/* Footer with Status and Date */}
            <View style={styles.footer}>
              <View style={[styles.statusBadge, { backgroundColor: stockStatus.bg }]}>
                <View style={[styles.statusDot, { backgroundColor: stockStatus.color }]} />
                <Text style={[styles.statusText, { color: stockStatus.color }]}>
                  {stockStatus.text}
                </Text>
              </View>

              {/* Created Date */}
              {item.$createdAt && (
                <Text style={styles.dateText}>
                  {new Date(item.$createdAt).toLocaleDateString('en-PK', {
                    month: 'short',
                    day: 'numeric'
                  })}
                </Text>
              )}
            </View>
          </View>

          {/* Arrow Indicator */}
          <View style={styles.arrowContainer}>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </View>
        </View>
      </TouchableOpacity>
    </Swipeable>
  );
});

ProductCard.displayName = 'ProductCard';

// Loading Skeleton Component
export function ProductCardSkeleton() {
  return (
    <View style={[styles.cardContainer, { opacity: 0.7 }]}>
      <View style={styles.card}>
        <View style={[styles.imagePlaceholder, { backgroundColor: "#E5E7EB" }]} />
        <View style={[styles.detailsContainer, { marginLeft: 16 }]}>
          <View style={{ width: "70%", height: 20, backgroundColor: "#E5E7EB", borderRadius: 4, marginBottom: 8 }} />
          <View style={{ width: "40%", height: 16, backgroundColor: "#E5E7EB", borderRadius: 4, marginBottom: 12 }} />
          <View style={{ width: "30%", height: 16, backgroundColor: "#E5E7EB", borderRadius: 4 }} />
        </View>
      </View>
    </View>
  );
}

// Quick Action Component (for inline actions)
export function ProductQuickActions({ onEdit, onDelete, item }) {
  const handleDelete = () => {
    Alert.alert(
      "Delete Product",
      `Are you sure you want to delete "${item.name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive",
          onPress: () => onDelete && onDelete(item)
        }
      ]
    );
  };

  return (
    <View style={styles.quickActionsContainer}>
      {onEdit && (
        <TouchableOpacity 
          style={[styles.quickActionButton, styles.quickEditButton]}
          onPress={() => onEdit(item)}
        >
          <Ionicons name="pencil" size={18} color="#3B82F6" />
          <Text style={styles.quickActionText}>Edit</Text>
        </TouchableOpacity>
      )}
      
      {onDelete && (
        <TouchableOpacity 
          style={[styles.quickActionButton, styles.quickDeleteButton]}
          onPress={handleDelete}
        >
          <Ionicons name="trash-bin" size={18} color="#DC2626" />
          <Text style={[styles.quickActionText, { color: "#DC2626" }]}>Delete</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    marginBottom: 12,
    borderRadius: 16,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  card: {
    flexDirection: "row",
    padding: 16,
    borderRadius: 16,
    overflow: "hidden",
  },
  imageContainer: {
    position: "relative",
    marginRight: 16,
  },
  imagePlaceholder: {
    width: 70,
    height: 70,
    borderRadius: 12,
    backgroundColor: "#F3E8FF",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E9D5FF",
  },
  stockBadge: {
    position: "absolute",
    top: -6,
    right: -6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#fff",
  },
  stockText: {
    fontSize: 10,
    fontWeight: "700",
  },
  detailsContainer: {
    flex: 1,
    justifyContent: "space-between",
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  productName: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
    marginRight: 12,
  },
  productPrice: {
    fontSize: 18,
    fontWeight: "700",
    color: "#7C3AED",
  },
  productDescription: {
    fontSize: 13,
    color: "#6B7280",
    lineHeight: 18,
    marginBottom: 12,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
  },
  dateText: {
    fontSize: 12,
    color: "#9CA3AF",
    fontWeight: "500",
  },
  arrowContainer: {
    justifyContent: "center",
    marginLeft: 8,
  },
  // Swipe Actions Styles
  actionsContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    borderRadius: 16,
    overflow: "hidden",
  },
  actionButton: {
    width: 80,
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 12,
  },
  editButton: {
    backgroundColor: "#3B82F6",
  },
  deleteButton: {
    backgroundColor: "#DC2626",
  },
  actionText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 4,
  },
  // Quick Actions Styles (for non-swipeable version)
  quickActionsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    marginTop: 8,
    gap: 12,
  },
  quickActionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#F3F4F6",
    gap: 6,
  },
  quickEditButton: {
    backgroundColor: "#EFF6FF",
  },
  quickDeleteButton: {
    backgroundColor: "#FEF2F2",
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#3B82F6",
  },
});

export default ProductCard;