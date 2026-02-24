/**
 * TypeScript interfaces for all 42 Cube data model schemas.
 *
 * Generated from repos/private/vyg/apps/cube/schema/cubes/*.yml
 *
 * Type mapping:
 *   Cube string  → string
 *   Cube number  → number
 *   Cube time    → string  (ISO 8601 date string returned by Cube API)
 *   Cube boolean → boolean
 *   Cube count/sum/avg/etc. measures → number
 *
 * Each interface has two sections:
 *   - dimensions: filterable/groupable attributes
 *   - measures:   aggregated/computed values
 *
 * Usage: import { CubeSchemas, CubeSchemaName } from './cube-schemas';
 */

// ---------------------------------------------------------------------------
// brands
// ---------------------------------------------------------------------------
export interface BrandsDimensions {
  id: string;
  name: string;
  domain: string;
  billing_customer_id?: string;
  faq_page_url?: string;
  hubspot_id?: string;
  address?: string;
  is_enabled?: string;
  tenant_id?: string;
  tos_url?: string;
  industry?: string;
  support_email?: string;
  privacy_policy_url?: string;
  created_at?: string;
  created_at_utc?: string;
  updated_at?: string;
  legacy_migrated_at?: string;
  legacy_id?: string;
  faq_scraped_at?: string;
  total_sales?: number;
  total_contacts?: number;
  total_earnings?: number;
  estimated_earnings?: number;
  _domain?: string;
  _route?: string;
  aov?: number;
  yearly_revenue?: number;
  storeleads_yearly_revenue?: number;
  estimated_gmv?: number;
  lead_value?: number;
  store_summary?: string;
  is_shaft?: boolean;
  shaft_urls?: string;
  run_successful?: string;
  texas_compliance?: boolean;
}

export interface BrandsMeasures {
  count?: number;
}

export interface Brands {
  dimensions?: Partial<BrandsDimensions>;
  measures?: Partial<BrandsMeasures>;
}

// ---------------------------------------------------------------------------
// brand_stats
// ---------------------------------------------------------------------------
export interface BrandStatsDimensions {
  brand_id: string;
  created_at?: string;
}

export interface BrandStatsMeasures {
  total_subscription_charges?: number;
  total_recurring_charges?: number;
  total_usage_charges?: number;
  total_recovered?: number;
  total_sales?: number;
  total_sales_amount?: number;
  total_recovered_amount?: number;
  total_recovered_orders?: number;
  recovered_aov?: number;
  total_conversation?: number;
  total_replied_conversation?: number;
  total_channel?: number;
  total_unsubscribed_channel?: number;
  impact?: number;
}

export interface BrandStats {
  dimensions?: Partial<BrandStatsDimensions>;
  measures?: Partial<BrandStatsMeasures>;
}

// ---------------------------------------------------------------------------
// brand_insights
// ---------------------------------------------------------------------------
export interface BrandInsightsDimensions {
  id: string;
  brand_id?: string;
  category?: string;
  tag?: string;
  topic?: string;
  body?: string;
  proposed_solution?: string;
  created_at?: string;
  updated_at?: string;
}

export interface BrandInsightsMeasures {
  count?: number;
}

export interface BrandInsights {
  dimensions?: Partial<BrandInsightsDimensions>;
  measures?: Partial<BrandInsightsMeasures>;
}

// ---------------------------------------------------------------------------
// brand_audit_log
// ---------------------------------------------------------------------------
export interface BrandAuditLogDimensions {
  id: string;
  brand_id?: string;
  description?: string;
  issue_type?: string;
  status?: string;
  rule_id?: string;
  is_compliant?: string;
  created_at?: string;
  updated_at?: string;
  last_checked?: string;
}

export interface BrandAuditLogMeasures {
  count?: number;
}

export interface BrandAuditLog {
  dimensions?: Partial<BrandAuditLogDimensions>;
  measures?: Partial<BrandAuditLogMeasures>;
}

// ---------------------------------------------------------------------------
// brand_integrations
// ---------------------------------------------------------------------------
export interface BrandIntegrationsDimensions {
  id: string;
  brand_id?: string;
  integration_id?: string;
  is_enabled?: string;
  status?: string;
  settings?: string;
  lookup_id?: string;
  created_at?: string;
  updated_at?: string;
  settings_shopify_id?: string;
  automation_state?: string;
  is_infobip_brand_approved?: string;
  brand_registration_status?: string;
  campaign_registration_status?: string;
  current_provider?: string;
}

export interface BrandIntegrationsMeasures {
  count?: number;
}

export interface BrandIntegrations {
  dimensions?: Partial<BrandIntegrationsDimensions>;
  measures?: Partial<BrandIntegrationsMeasures>;
}

// ---------------------------------------------------------------------------
// brand_subscription
// ---------------------------------------------------------------------------
export interface BrandSubscriptionDimensions {
  id: string;
  brand_id?: string;
  plan_id?: string;
  payment_source_id?: string;
  status?: string;
  external_id?: string;
  legacy_id?: string;
  plan_name?: string;
  gateway?: string;
  gateway_external_id?: string;
  gateway_account_id?: string;
  usage_charge_percentage?: number;
  total_charges?: number;
  created_at?: string;
  created_at_utc?: string;
  updated_at?: string;
  last_billed_at?: string;
  activated_at?: string;
  started_at?: string;
}

export interface BrandSubscriptionMeasures {
  count?: number;
}

export interface BrandSubscription {
  dimensions?: Partial<BrandSubscriptionDimensions>;
  measures?: Partial<BrandSubscriptionMeasures>;
}

// ---------------------------------------------------------------------------
// conversations
// ---------------------------------------------------------------------------
export interface ConversationsDimensions {
  id: string;
  brand_id?: string;
  channel_id?: string;
  checkout_id?: string;
  cart_id?: string;
  workflow_id?: string;
  is_hidden?: string;
  extra_data?: string;
  front_id?: string;
  created_at?: string;
  updated_at?: string;
  legacy_migrated_at?: string;
}

export interface ConversationsMeasures {
  count?: number;
  reply_count?: number;
  sent_count?: number;
}

export interface Conversations {
  dimensions?: Partial<ConversationsDimensions>;
  measures?: Partial<ConversationsMeasures>;
}

// ---------------------------------------------------------------------------
// conversation_messages
// ---------------------------------------------------------------------------
export interface ConversationMessagesDimensions {
  id: string;
  conversation_id?: string;
  external_id?: string;
  direction?: string;
  status?: string;
  body?: string;
  extra_data?: string;
  created_at?: string;
  updated_at?: string;
  scheduled_for?: string;
  legacy_migrated_at?: string;
  sent_at?: string;
}

export interface ConversationMessagesMeasures {
  count?: number;
  sent_message_count?: number;
  reply_count?: number;
  outgoing_count?: number;
  delivery_count?: number;
  reply_rate?: number;
  delivery_rate?: number;
}

export interface ConversationMessages {
  dimensions?: Partial<ConversationMessagesDimensions>;
  measures?: Partial<ConversationMessagesMeasures>;
}

// ---------------------------------------------------------------------------
// conversation_feedback
// ---------------------------------------------------------------------------
export interface ConversationFeedbackDimensions {
  id: string;
  conversation_id?: string;
  message_id?: string;
  comment?: string;
  rating?: number;
  created_at?: string;
  updated_at?: string;
  legacy_migrated_at?: string;
}

export interface ConversationFeedbackMeasures {
  count?: number;
}

export interface ConversationFeedback {
  dimensions?: Partial<ConversationFeedbackDimensions>;
  measures?: Partial<ConversationFeedbackMeasures>;
}

// ---------------------------------------------------------------------------
// conversation_files
// ---------------------------------------------------------------------------
export interface ConversationFilesDimensions {
  id: string;
  conversation_id?: string;
  message_id?: string;
  file_id?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ConversationFilesMeasures {
  count?: number;
}

export interface ConversationFiles {
  dimensions?: Partial<ConversationFilesDimensions>;
  measures?: Partial<ConversationFilesMeasures>;
}

// ---------------------------------------------------------------------------
// conversation_message_insights
// ---------------------------------------------------------------------------
export interface ConversationMessageInsightsDimensions {
  id: string;
  brand_insight_id?: string;
  conversation_id?: string;
  conversation_message_id?: string;
  index_start?: number;
  index_end?: number;
  sentiment?: string;
  category?: string;
  tag?: string;
  conversation_summary?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ConversationMessageInsightsMeasures {
  count?: number;
}

export interface ConversationMessageInsights {
  dimensions?: Partial<ConversationMessageInsightsDimensions>;
  measures?: Partial<ConversationMessageInsightsMeasures>;
}

// ---------------------------------------------------------------------------
// contact_channels
// ---------------------------------------------------------------------------
export interface ContactChannelsDimensions {
  id: string;
  contact_id?: string;
  brand_integration_id?: string;
  username?: string;
  external_id?: string;
  extra_data?: string;
  status?: string;
  compliance_type?: string;
  created_at?: string;
  updated_at?: string;
  last_engaged_at?: string;
}

export interface ContactChannelsMeasures {
  count?: number;
  unsubscribe_count?: number;
  unsubscribe_rate?: number;
}

export interface ContactChannels {
  dimensions?: Partial<ContactChannelsDimensions>;
  measures?: Partial<ContactChannelsMeasures>;
}

// ---------------------------------------------------------------------------
// orders
// ---------------------------------------------------------------------------
export interface OrdersDimensions {
  id: string;
  contact_id?: string;
  cart_id?: string;
  checkout_id?: string;
  brand_integration_id?: string;
  workflow_id?: string;
  external_id?: string;
  number?: string;
  state?: string;
  currency_code?: string;
  billing_status?: string;
  billable_amount?: string;
  total?: string;
  cleaned_raw_data?: string;
  created_at?: string;
  updated_at?: string;
  legacy_migrated_at?: string;
}

export interface OrdersMeasures {
  count?: number;
  recovered_count?: number;
  recovery_rate?: number;
  recovered_sales?: number;
  total_amount?: number;
  aov?: number;
  impact?: number;
}

export interface Orders {
  dimensions?: Partial<OrdersDimensions>;
  measures?: Partial<OrdersMeasures>;
}

// ---------------------------------------------------------------------------
// carts
// ---------------------------------------------------------------------------
export interface CartsDimensions {
  id: string;
  external_id?: string;
  total?: string;
  state?: string;
  contact_id?: string;
  brand_integration_id?: string;
  data?: string;
  created_at?: string;
  updated_at?: string;
  legacy_migrated_at?: string;
}

export interface CartsMeasures {
  count?: number;
}

export interface Carts {
  dimensions?: Partial<CartsDimensions>;
  measures?: Partial<CartsMeasures>;
}

// ---------------------------------------------------------------------------
// checkouts
// ---------------------------------------------------------------------------
export interface CheckoutsDimensions {
  id: string;
  contact_id?: string;
  brand_integration_id?: string;
  external_id?: string;
  state?: string;
  currency_code?: string;
  shipping_tz?: string;
  shipping_country_code?: string;
  shipping_province?: string;
  total_price?: string;
  extra_data?: string;
  cleaned_raw_data?: string;
  skip_reason?: string;
  is_historical?: string;
  error?: string;
  conversations_count?: number;
  checkout_details?: string;
  created_at?: string;
  updated_at?: string;
  completed_at?: string;
  abandoned_at?: string;
}

export interface CheckoutsMeasures {
  count?: number;
  recovered_count?: number;
}

export interface Checkouts {
  dimensions?: Partial<CheckoutsDimensions>;
  measures?: Partial<CheckoutsMeasures>;
}

// ---------------------------------------------------------------------------
// products
// ---------------------------------------------------------------------------
export interface ProductsDimensions {
  id: string;
  brand_integration_id?: string;
  title?: string;
  original_title?: string;
  created_at?: string;
  updated_at?: string;
  legacy_migrated_at?: string;
}

export interface ProductsMeasures {
  count?: number;
}

export interface Products {
  dimensions?: Partial<ProductsDimensions>;
  measures?: Partial<ProductsMeasures>;
}

// ---------------------------------------------------------------------------
// order_conversations
// ---------------------------------------------------------------------------
export interface OrderConversationsDimensions {
  id: string;
  conversation_id?: string;
  order_id?: string;
  created_at?: string;
  updated_at?: string;
}

export interface OrderConversationsMeasures {
  count?: number;
}

export interface OrderConversations {
  dimensions?: Partial<OrderConversationsDimensions>;
  measures?: Partial<OrderConversationsMeasures>;
}

// ---------------------------------------------------------------------------
// workflows
// ---------------------------------------------------------------------------
export interface WorkflowsDimensions {
  id: string;
  brand_integration_id?: string;
  discount_rule_id?: string;
  name?: string;
  type?: string;
  goal?: string;
  action?: string;
  rules?: string;
  message?: string;
  timezone?: string;
  is_paused?: string;
  conversations_count?: number;
  orders_count?: number;
  orders_total_amount?: number;
  created_at?: string;
  updated_at?: string;
  starts_at?: string;
  ends_at?: string;
  legacy_migrated_at?: string;
}

export interface WorkflowsMeasures {
  count?: number;
  count_published?: number;
}

export interface Workflows {
  dimensions?: Partial<WorkflowsDimensions>;
  measures?: Partial<WorkflowsMeasures>;
}

// ---------------------------------------------------------------------------
// workflow_goals
// ---------------------------------------------------------------------------
export interface WorkflowGoalsDimensions {
  id: string;
  brand_id?: string;
  workflow_id?: string;
  conversation_id?: string;
  contact_id?: string;
  attribution?: string;
  created_at?: string;
  updated_at?: string;
}

export interface WorkflowGoalsMeasures {
  count?: number;
}

export interface WorkflowGoals {
  dimensions?: Partial<WorkflowGoalsDimensions>;
  measures?: Partial<WorkflowGoalsMeasures>;
}

// ---------------------------------------------------------------------------
// workflow_goal_state_change_events
// ---------------------------------------------------------------------------
export interface WorkflowGoalStateChangeEventsDimensions {
  id: string;
  workflow_id?: string;
  conversation_id?: string;
  checkout_id?: string;
  state?: string;
  state_display?: string;
  is_holdout?: boolean;
  created_at?: string;
}

export interface WorkflowGoalStateChangeEventsMeasures {
  count?: number;
  holdout_count?: number;
  treatment_count?: number;
  holdout_converted_count?: number;
  treatment_converted_count?: number;
}

export interface WorkflowGoalStateChangeEvents {
  dimensions?: Partial<WorkflowGoalStateChangeEventsDimensions>;
  measures?: Partial<WorkflowGoalStateChangeEventsMeasures>;
}

// ---------------------------------------------------------------------------
// flow_events
// ---------------------------------------------------------------------------
export interface FlowEventsDimensions {
  id: string;
  brand_id?: string;
  workflow_id?: string;
  contact_id?: string;
  contact_channel_id?: string;
  state?: string;
  event_type?: string;
  event_id?: string;
  is_holdout?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface FlowEventsMeasures {
  count?: number;
  holdout_count?: number;
  treatment_count?: number;
}

export interface FlowEvents {
  dimensions?: Partial<FlowEventsDimensions>;
  measures?: Partial<FlowEventsMeasures>;
}

// ---------------------------------------------------------------------------
// subscriptions
// ---------------------------------------------------------------------------
export interface SubscriptionsDimensions {
  id: string;
  brand_id?: string;
  plan_id?: string;
  payment_source_id?: string;
  status?: string;
  external_id?: string;
  legacy_id?: string;
  total_charges?: number;
  checkout_expired_at?: string;
  created_at?: string;
  updated_at?: string;
  last_billed_at?: string;
  activated_at?: string;
  started_at?: string;
}

export interface SubscriptionsMeasures {
  count?: number;
}

export interface Subscriptions {
  dimensions?: Partial<SubscriptionsDimensions>;
  measures?: Partial<SubscriptionsMeasures>;
}

// ---------------------------------------------------------------------------
// subscription_charges
// ---------------------------------------------------------------------------
export interface SubscriptionChargesDimensions {
  id: string;
  subscription_id?: string;
  brand_id?: string;
  plan_id?: string;
  external_id?: string;
  legacy_id?: string;
  type?: string;
  status?: string;
  amount?: number;
  extra_data?: string;
  invoice_pdf?: string;
  created_at?: string;
  updated_at?: string;
  charge_collected_at?: string;
}

export interface SubscriptionChargesMeasures {
  count?: number;
  earnings?: number;
  total_recurring_fees?: number;
  total_usage_fees?: number;
  total_earnings_stripe?: number;
  total_earnings_shopify?: number;
}

export interface SubscriptionCharges {
  dimensions?: Partial<SubscriptionChargesDimensions>;
  measures?: Partial<SubscriptionChargesMeasures>;
}

// ---------------------------------------------------------------------------
// subscription_payment_source
// ---------------------------------------------------------------------------
export interface SubscriptionPaymentSourceDimensions {
  id: string;
  brand_id?: string;
  gateway?: string;
  external_id?: string;
  gateway_account_id?: string;
  legacy_id?: string;
  created_at?: string;
  updated_at?: string;
}

export interface SubscriptionPaymentSourceMeasures {
  count?: number;
}

export interface SubscriptionPaymentSource {
  dimensions?: Partial<SubscriptionPaymentSourceDimensions>;
  measures?: Partial<SubscriptionPaymentSourceMeasures>;
}

// ---------------------------------------------------------------------------
// plans
// ---------------------------------------------------------------------------
export interface PlansDimensions {
  id: string;
  name?: string;
  description?: string;
  frequency?: string;
  price?: string;
  usage_charge_percentage?: string;
  status?: string;
  extra_data?: string;
  created_at?: string;
  updated_at?: string;
}

export interface PlansMeasures {
  count?: number;
}

export interface Plans {
  dimensions?: Partial<PlansDimensions>;
  measures?: Partial<PlansMeasures>;
}

// ---------------------------------------------------------------------------
// stripe_invoices (cube name: invoices, table: stripe.invoices)
// ---------------------------------------------------------------------------
export interface StripeInvoicesDimensions {
  id: string;
  status?: string;
  hosted_invoice_url?: string;
  invoice_pdf?: string;
  total?: number;
  created?: number;
  product_id?: string;
  updated_at?: string;
}

export interface StripeInvoicesMeasures {
  /** No explicit measures defined; count available via Cube default. */
  count?: number;
}

export interface StripeInvoices {
  dimensions?: Partial<StripeInvoicesDimensions>;
  measures?: Partial<StripeInvoicesMeasures>;
}

// ---------------------------------------------------------------------------
// users
// ---------------------------------------------------------------------------
export interface UsersDimensions {
  id: string;
  tenant_id?: string;
  email?: string;
  given_name?: string;
  family_name?: string;
  phone?: string;
  role?: string;
  state?: string;
  is_enabled?: string;
  is_staff?: string;
  hubspot_id?: string;
  password?: string;
  created_at?: string;
  updated_at?: string;
  last_login?: string;
}

export interface UsersMeasures {
  count?: number;
}

export interface Users {
  dimensions?: Partial<UsersDimensions>;
  measures?: Partial<UsersMeasures>;
}

// ---------------------------------------------------------------------------
// contacts
// ---------------------------------------------------------------------------
export interface ContactsDimensions {
  id: string;
  brand_id?: string;
  given_name?: string;
  family_name?: string;
  full_name?: string;
  source?: string;
  external_id?: string;
  legacy_id?: string;
  buyer_accepts_sms_marketing?: string;
  created_at?: string;
  updated_at?: string;
  legacy_migrated_at?: string;
}

export interface ContactsMeasures {
  count?: number;
}

export interface Contacts {
  dimensions?: Partial<ContactsDimensions>;
  measures?: Partial<ContactsMeasures>;
}

// ---------------------------------------------------------------------------
// leads
// ---------------------------------------------------------------------------
export interface LeadsDimensions {
  id: string;
  brand_id?: string;
  tenant_id?: string;
  user_id?: string;
  first_name?: string;
  last_name?: string;
  full_name?: string;
  email?: string;
  store_url?: string;
  store_type?: string;
  support_email?: string;
  support_phone?: string;
  billing_email?: string;
  company_name?: string;
  company_website?: string;
  source_type?: string;
  source_name?: string;
  extra_data?: string;
  created_at?: string;
  updated_at?: string;
}

export interface LeadsMeasures {
  count?: number;
}

export interface Leads {
  dimensions?: Partial<LeadsDimensions>;
  measures?: Partial<LeadsMeasures>;
}

// ---------------------------------------------------------------------------
// partners
// ---------------------------------------------------------------------------
export interface PartnersDimensions {
  id: string;
  name?: string;
  email?: string;
  state?: string;
  extra_data?: string;
  created_at?: string;
  updated_at?: string;
}

export interface PartnersMeasures {
  count?: number;
}

export interface Partners {
  dimensions?: Partial<PartnersDimensions>;
  measures?: Partial<PartnersMeasures>;
}

// ---------------------------------------------------------------------------
// partner_tenant (cube name: partner_tenants)
// ---------------------------------------------------------------------------
export interface PartnerTenantDimensions {
  id: string;
  partner_id?: string;
  tenant_id?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
}

export interface PartnerTenantMeasures {
  count?: number;
}

export interface PartnerTenant {
  dimensions?: Partial<PartnerTenantDimensions>;
  measures?: Partial<PartnerTenantMeasures>;
}

// ---------------------------------------------------------------------------
// tenants
// ---------------------------------------------------------------------------
export interface TenantsDimensions {
  id: string;
  name?: string;
  type?: string;
  is_enabled?: string;
  email?: string;
  phone?: string;
  hubspot_id?: string;
  created_at?: string;
  updated_at?: string;
}

export interface TenantsMeasures {
  count?: number;
}

export interface Tenants {
  dimensions?: Partial<TenantsDimensions>;
  measures?: Partial<TenantsMeasures>;
}

// ---------------------------------------------------------------------------
// integrations
// ---------------------------------------------------------------------------
export interface IntegrationsDimensions {
  id: string;
  name?: string;
  description?: string;
  summary?: string;
  category?: string;
  class_path?: string;
  properties?: string;
  support_url?: string;
  is_published?: string;
  created_at?: string;
  updated_at?: string;
}

export interface IntegrationsMeasures {
  count?: number;
}

export interface Integrations {
  dimensions?: Partial<IntegrationsDimensions>;
  measures?: Partial<IntegrationsMeasures>;
}

// ---------------------------------------------------------------------------
// kb_cards
// ---------------------------------------------------------------------------
export interface KbCardsDimensions {
  id: string;
  brand_id?: string;
  author_id?: string;
  status?: string;
  title?: string;
  content?: string;
  source?: string;
  legacy_migrated?: string;
  weight?: number;
  created_at?: string;
  updated_at?: string;
}

export interface KbCardsMeasures {
  count?: number;
}

export interface KbCards {
  dimensions?: Partial<KbCardsDimensions>;
  measures?: Partial<KbCardsMeasures>;
}

// ---------------------------------------------------------------------------
// discount_codes
// ---------------------------------------------------------------------------
export interface DiscountCodesDimensions {
  id: string;
  brand_id?: string;
  conversation_id?: string;
  external_id?: string;
  code?: string;
  created_at?: string;
  updated_at?: string;
}

export interface DiscountCodesMeasures {
  count?: number;
}

export interface DiscountCodes {
  dimensions?: Partial<DiscountCodesDimensions>;
  measures?: Partial<DiscountCodesMeasures>;
}

// ---------------------------------------------------------------------------
// discount_rules
// ---------------------------------------------------------------------------
export interface DiscountRulesDimensions {
  id: string;
  brand_id?: string;
  type?: string;
  value?: string;
  legacy_discount_code?: string;
  created_at?: string;
  updated_at?: string;
  legacy_migrated_at?: string;
}

export interface DiscountRulesMeasures {
  count?: number;
  duration?: number;
}

export interface DiscountRules {
  dimensions?: Partial<DiscountRulesDimensions>;
  measures?: Partial<DiscountRulesMeasures>;
}

// ---------------------------------------------------------------------------
// files
// ---------------------------------------------------------------------------
export interface FilesDimensions {
  id: string;
  name?: string;
  url?: string;
  type?: string;
  created_at?: string;
  updated_at?: string;
}

export interface FilesMeasures {
  count?: number;
}

export interface Files {
  dimensions?: Partial<FilesDimensions>;
  measures?: Partial<FilesMeasures>;
}

// ---------------------------------------------------------------------------
// earning_stats
// ---------------------------------------------------------------------------
export interface EarningStatsDimensions {
  /** primary key: brand_id */
  id: string;
  total?: number;
  created_at?: string;
}

export interface EarningStatsMeasures {
  count?: number;
  total_earnings?: number;
}

export interface EarningStats {
  dimensions?: Partial<EarningStatsDimensions>;
  measures?: Partial<EarningStatsMeasures>;
}

// ---------------------------------------------------------------------------
// earning_stats_daily
// ---------------------------------------------------------------------------
export interface EarningStatsDailyDimensions {
  /** primary key: brand_id */
  id: string;
  total?: number;
  total_with_trialled?: number;
  created_at?: string;
}

export interface EarningStatsDailyMeasures {
  count?: number;
  total_earnings?: number;
  total_earnings_with_trialled?: number;
}

export interface EarningStatsDaily {
  dimensions?: Partial<EarningStatsDailyDimensions>;
  measures?: Partial<EarningStatsDailyMeasures>;
}

// ---------------------------------------------------------------------------
// trusthub_rules
// ---------------------------------------------------------------------------
export interface TrusthubRulesDimensions {
  id: string;
  name?: string;
  title?: string;
  brief_description?: string;
  how_rule_works?: string;
  documentation_link?: string;
  locked?: string;
  created_at?: string;
  updated_at?: string;
}

export interface TrusthubRulesMeasures {
  count?: number;
}

export interface TrusthubRules {
  dimensions?: Partial<TrusthubRulesDimensions>;
  measures?: Partial<TrusthubRulesMeasures>;
}

// ---------------------------------------------------------------------------
// account_permissions
// ---------------------------------------------------------------------------
export interface AccountPermissionsDimensions {
  id: string;
  audience_id?: string;
  audience_type?: string;
  action?: string;
  state?: string;
  attribute?: string;
  created_at?: string;
  updated_at?: string;
}

export interface AccountPermissionsMeasures {
  count?: number;
}

export interface AccountPermissions {
  dimensions?: Partial<AccountPermissionsDimensions>;
  measures?: Partial<AccountPermissionsMeasures>;
}

// ---------------------------------------------------------------------------
// plan_count
// ---------------------------------------------------------------------------
export interface PlanCountDimensions {
  /** primary key: brand_id */
  brand_id?: string;
  plan_name?: string;
  created_at?: string;
}

export interface PlanCountMeasures {
  active_brands?: number;
  churned_brands?: number;
  new_activations?: number;
}

export interface PlanCount {
  dimensions?: Partial<PlanCountDimensions>;
  measures?: Partial<PlanCountMeasures>;
}

// ---------------------------------------------------------------------------
// CubeSchemaName — union of all 42 cube names as string literals
// ---------------------------------------------------------------------------
export type CubeSchemaName =
  | 'brands'
  | 'brand_stats'
  | 'brand_insights'
  | 'brand_audit_log'
  | 'brand_integrations'
  | 'brand_subscription'
  | 'conversations'
  | 'conversation_messages'
  | 'conversation_feedback'
  | 'conversation_files'
  | 'conversation_message_insights'
  | 'contact_channels'
  | 'orders'
  | 'carts'
  | 'checkouts'
  | 'products'
  | 'order_conversations'
  | 'workflows'
  | 'workflow_goals'
  | 'workflow_goal_state_change_events'
  | 'flow_events'
  | 'subscriptions'
  | 'subscription_charges'
  | 'subscription_payment_source'
  | 'plans'
  | 'stripe_invoices'
  | 'users'
  | 'contacts'
  | 'leads'
  | 'partners'
  | 'partner_tenant'
  | 'tenants'
  | 'integrations'
  | 'kb_cards'
  | 'discount_codes'
  | 'discount_rules'
  | 'files'
  | 'earning_stats'
  | 'earning_stats_daily'
  | 'trusthub_rules'
  | 'account_permissions'
  | 'plan_count';

// ---------------------------------------------------------------------------
// CubeSchemas — map from schema name to its typed shape
// ---------------------------------------------------------------------------
export interface CubeSchemas {
  brands: Brands;
  brand_stats: BrandStats;
  brand_insights: BrandInsights;
  brand_audit_log: BrandAuditLog;
  brand_integrations: BrandIntegrations;
  brand_subscription: BrandSubscription;
  conversations: Conversations;
  conversation_messages: ConversationMessages;
  conversation_feedback: ConversationFeedback;
  conversation_files: ConversationFiles;
  conversation_message_insights: ConversationMessageInsights;
  contact_channels: ContactChannels;
  orders: Orders;
  carts: Carts;
  checkouts: Checkouts;
  products: Products;
  order_conversations: OrderConversations;
  workflows: Workflows;
  workflow_goals: WorkflowGoals;
  workflow_goal_state_change_events: WorkflowGoalStateChangeEvents;
  flow_events: FlowEvents;
  subscriptions: Subscriptions;
  subscription_charges: SubscriptionCharges;
  subscription_payment_source: SubscriptionPaymentSource;
  plans: Plans;
  stripe_invoices: StripeInvoices;
  users: Users;
  contacts: Contacts;
  leads: Leads;
  partners: Partners;
  partner_tenant: PartnerTenant;
  tenants: Tenants;
  integrations: Integrations;
  kb_cards: KbCards;
  discount_codes: DiscountCodes;
  discount_rules: DiscountRules;
  files: Files;
  earning_stats: EarningStats;
  earning_stats_daily: EarningStatsDaily;
  trusthub_rules: TrusthubRules;
  account_permissions: AccountPermissions;
  plan_count: PlanCount;
}
