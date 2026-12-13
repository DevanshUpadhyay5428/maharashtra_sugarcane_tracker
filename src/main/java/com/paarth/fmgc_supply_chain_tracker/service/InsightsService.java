package com.paarth.fmgc_supply_chain_tracker.service;

import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class InsightsService {
    private static final Pattern YEAR=Pattern.compile("\\d{2,4}");
    private final ObjectMapper json;
    private final Resource historical;
    @Autowired public InsightsService(ObjectMapper json){this(json,new ClassPathResource("analytics/historical-data.json"));}
    public InsightsService(ObjectMapper json,Resource historical){this.json=json;this.historical=historical;}

    public List<Insight> calculate(){return readAndCalculate();}
    private List<Insight> readAndCalculate(){
        try(var input=historical.getInputStream()){
            JsonNode root=json.readTree(input);JsonNode rain=root.path("RAINFALL_DATA"),crush=root.path("HARVEST_CRUSH_DATA"),sugar=root.path("SUGAR_DATA"),enso=root.path("ENSO_DATA");
            List<Pair> lag=pairByYear(rain,crush,"season","pctDeviation","crushedMmt",1),same=pairByYear(rain,crush,"season","pctDeviation","crushedMmt",0),oni=pairByYear(enso,rain,"year","oniPeak","pctDeviation",0),sugarCrush=pairBySeason(crush,sugar,"crushedMmt","prodLmt");
            return List.of(new Insight("Rainfall deviation (Y) vs. cane crushed (season starting Y+1)",correlation("lagged rainfall",lag),lag.size()),new Insight("Rainfall deviation vs. cane crushed (same year)",correlation("same-year rainfall",same),same.size()),new Insight("ONI peak vs. rainfall deviation",correlation("ONI and rainfall",oni),oni.size()),new Insight("Cane crushed vs. sugar production",correlation("crush and sugar",sugarCrush),sugarCrush.size()));
        }catch(IOException e){throw new IllegalStateException("Historical analytics dataset could not be read",e);}
    }
    private static List<Pair> pairByYear(JsonNode left,JsonNode right,String rightYearField,String leftValue,String rightValue,int rightYearOffset){List<Pair> pairs=new ArrayList<>();for(JsonNode a:left){int y=year(label(a.path("year")));for(JsonNode b:right)if(year(label(b.path(rightYearField)))==y+rightYearOffset){pairs.add(new Pair(a.path(leftValue).asDouble(),b.path(rightValue).asDouble()));break;}}return pairs;}
    private static List<Pair> pairBySeason(JsonNode left,JsonNode right,String leftValue,String rightValue){List<Pair> pairs=new ArrayList<>();for(JsonNode a:left){int y=year(label(a.path("season")));for(JsonNode b:right)if(year(label(b.path("season")))==y){pairs.add(new Pair(a.path(leftValue).asDouble(),b.path(rightValue).asDouble()));break;}}return pairs;}
    private static String label(JsonNode value){return value.isNumber()?Integer.toString(value.asInt()):value.asString("");}
    private static double correlation(String label,List<Pair> pairs){try{return pearson(pairs);}catch(IllegalArgumentException error){throw new IllegalArgumentException(label+" has only "+pairs.size()+" matched observations",error);}}
    public static int year(String label){Matcher m=YEAR.matcher(label);if(!m.find())return -1;int y=Integer.parseInt(m.group());return y<100?2000+y:y;}
    public static double pearson(List<Pair> pairs){if(pairs.size()<2)throw new IllegalArgumentException("At least two paired observations are required");double mx=pairs.stream().mapToDouble(pair -> pair.x()).average().orElseThrow(),my=pairs.stream().mapToDouble(pair -> pair.y()).average().orElseThrow(),num=0,dx=0,dy=0;for(Pair p:pairs){double x=p.x-mx,y=p.y-my;num+=x*y;dx+=x*x;dy+=y*y;}if(dx==0||dy==0)throw new IllegalArgumentException("Correlation is undefined for a constant series");return num/Math.sqrt(dx*dy);}
    public record Pair(double x,double y){}
    public record Insight(String label,double r,int n){}
}
