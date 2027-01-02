package com.ezpz.fitness;

import android.content.Intent;
import android.net.Uri;
import com.android.billingclient.api.*;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.*;

@CapacitorPlugin(name="EzpzMembership")
public class MembershipPlugin extends Plugin implements PurchasesUpdatedListener {
    private static final String PRODUCT="ezpz_membership";
    private BillingClient billing;
    private ProductDetails details;
    private final Map<String,String> offers=new HashMap<>();
    private PluginCall pending;
    private static boolean ok(BillingResult result) {
        return result.getResponseCode()==BillingClient.BillingResponseCode.OK;
    }
    private void run(PluginCall call, Runnable action) {
        if (!BuildConfig.PUBLIC_BILLING) {call.reject("Closed testing");return;}
        getActivity().runOnUiThread(()->{
            if(billing==null) billing=BillingClient.newBuilder(getContext()).setListener(this)
                .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
                .enableAutoServiceReconnection().build();
            if(billing.isReady()){action.run();return;}
            billing.startConnection(new BillingClientStateListener(){
                public void onBillingServiceDisconnected(){}
                public void onBillingSetupFinished(BillingResult result){
                    if(ok(result)) action.run();else call.reject("Play unavailable");
                }
            });
        });
    }
    @PluginMethod public void prices(PluginCall call) {
        run(call,()->{
            QueryProductDetailsParams.Product product=QueryProductDetailsParams.Product.newBuilder()
                .setProductId(PRODUCT).setProductType(BillingClient.ProductType.SUBS).build();
            billing.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(Collections.singletonList(product)).build(),(result,list)->{
                if(!ok(result)||list.getProductDetailsList().isEmpty()){call.reject("Plans unavailable");return;}
                details=list.getProductDetailsList().get(0);
                offers.clear();
                JSObject plans=new JSObject();
                if(details.getSubscriptionOfferDetails()!=null)
                for(ProductDetails.SubscriptionOfferDetails offer:details.getSubscriptionOfferDetails()){
                    String id=offer.getBasePlanId();
                    if(offer.getOfferId()!=null||!("monthly".equals(id)||"annual".equals(id)))continue;
                    List<ProductDetails.PricingPhase> phases=offer.getPricingPhases().getPricingPhaseList();
                    if(phases.size()!=1)continue;
                    ProductDetails.PricingPhase phase=phases.get(0);
                    if(!phase.getBillingPeriod().equals(id.equals("annual")?"P1Y":"P1M")||
                       phase.getRecurrenceMode()!=ProductDetails.RecurrenceMode.INFINITE_RECURRING)continue;
                    offers.put(id,offer.getOfferToken());
                    JSObject price=new JSObject();price.put("label",phase.getFormattedPrice());
                    price.put("micros",phase.getPriceAmountMicros());price.put("currency",phase.getPriceCurrencyCode());
                    plans.put(id,price);
                }
                call.resolve(plans);
            });
        });
    }
    @PluginMethod public void buy(PluginCall call) {
        run(call,()->{
            String plan=call.getString("plan"),hash=call.getString("hash","");
            if(pending!=null||!offers.containsKey(plan)||!hash.matches("[a-f0-9]{64}")){call.reject("Refresh plans");return;}
            BillingFlowParams.ProductDetailsParams item=BillingFlowParams.ProductDetailsParams.newBuilder()
                .setProductDetails(details).setOfferToken(offers.get(plan)).build();
            pending=call;
            BillingResult result=billing.launchBillingFlow(getActivity(),BillingFlowParams.newBuilder()
                .setObfuscatedAccountId(hash).setProductDetailsParamsList(Collections.singletonList(item)).build());
            if(!ok(result)&&pending!=null){pending=null;call.reject("Could not open checkout");}
        });
    }
    @Override public void onPurchasesUpdated(BillingResult result,List<Purchase> purchases){
        PluginCall call=pending;pending=null;
        if(call==null)return;
        if(result.getResponseCode()==BillingClient.BillingResponseCode.USER_CANCELED){call.resolve();return;}
        resolve(call,result,purchases);
    }
    private void resolve(PluginCall call,BillingResult result,List<Purchase> purchases){
        if(!ok(result)){call.reject("Play unavailable");return;}
        JSObject data=new JSObject();
        if(purchases!=null)for(Purchase purchase:purchases){
            if(!purchase.getProducts().contains(PRODUCT))continue;
            if(purchase.getPurchaseState()==Purchase.PurchaseState.PURCHASED){
                data.put("token",purchase.getPurchaseToken());break;
            }
            if(purchase.getPurchaseState()==Purchase.PurchaseState.PENDING)data.put("pending",true);
        }
        call.resolve(data);
    }
    @PluginMethod public void restore(PluginCall call){
        run(call,()->billing.queryPurchasesAsync(QueryPurchasesParams.newBuilder()
            .setProductType(BillingClient.ProductType.SUBS).build(),(result,purchases)->resolve(call,result,purchases)));
    }
    @PluginMethod public void manage(PluginCall call){
        if(!BuildConfig.PUBLIC_BILLING){call.reject("Closed testing");return;}
        try{
            getActivity().startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(
                "https://play.google.com/store/account/subscriptions?sku="+PRODUCT+"&package="+getContext().getPackageName())));
            call.resolve();
        }catch(Exception ex){call.reject("Google Play unavailable");}
    }
    @Override protected void handleOnDestroy(){
        if(billing!=null)billing.endConnection();
        super.handleOnDestroy();
    }
}
